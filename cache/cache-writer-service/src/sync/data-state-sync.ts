import type { IDataStateApi } from 'waves-grpc-services-client';

import { OneContractStateKeyModel } from '../../../cache-common/models';
import { getSuffixesForKey } from '../../../cache-common/utils';
import sentryLoggerService, { log, rollbarLoggerService, SentryLoggingTags } from '../services/logger';

const syncStateFromScratch = async (
    address: string,
    dataEntriesApi: Pick<IDataStateApi, 'fetchState'>,
    retryCount = 0,
    maxRetries = 10,
): Promise<void> => {
    try {
        rollbarLoggerService.log({ message: `[${address}] Getting data from ${address}` });
        const state = await dataEntriesApi.fetchState(address);
        rollbarLoggerService.log({ message: `[${address}] Fetched data from ${address}` });

        await OneContractStateKeyModel.markToDelete(address);
        await OneContractStateKeyModel.cacheBatch(
            state
                .map(({ key, value, type }) => ({
                    contract: address,
                    key,
                    value,
                    type,
                    prefix: key.split('_')[0],
                    suffixes: getSuffixesForKey(key),
                    fullKey: `${address}-${key}`,
                    toDelete: false,
                }))
                .filter(({ key }) => !key.toLowerCase().includes('debug') && !key.toLowerCase().includes('_lap_')),
        );
        await OneContractStateKeyModel.purgeContract(address);
    } catch (e) {
        const errorMessage = (e as any)?.message || String(e);

        if (retryCount >= maxRetries) {
            console.error(`[${address}] Failed to sync state after ${maxRetries} attempts. Skipping contract.`);
            sentryLoggerService.captureException(e, {
                tags: { [SentryLoggingTags.BU]: true },
                extra: {
                    address,
                    message: `Cannot download state after ${maxRetries} retries: ${address}`,
                    retryCount,
                },
            });
            return; // Skip this contract and continue with others
        }

        const delay = Math.min(1000 * Math.pow(2, retryCount), 30000);
        console.warn(
            `[${address}] Error fetching state (attempt ${retryCount + 1}/${maxRetries}): ${errorMessage}. Retrying in ${delay / 1000}s...`,
        );

        sentryLoggerService.captureException(e, {
            tags: { [SentryLoggingTags.BU]: true },
            extra: { address, message: `Cannot download state of the contract ${address}`, retryCount },
        });

        await new Promise((resolve) => setTimeout(resolve, delay));
        await syncStateFromScratch(address, dataEntriesApi, retryCount + 1, maxRetries);
    }
};

const startDataStateSync = async (accountsApi: Pick<IDataStateApi, 'fetchState'>, addressesToCache: string[]) => {
    const syncStartTime = Date.now();
    log('contracts states sync...');
    for (const address of addressesToCache) {
        if (address) {
            const addressSyncStartTime = Date.now();
            log(`[${address}] sync...`);
            await syncStateFromScratch(address, accountsApi);
            log(`[${address}] sync end in`, (Date.now() - addressSyncStartTime) / 1000, 's');
        } else {
            console.log('undefined value found in sync!!!');
        }
    }
    log('contracts states sync end in', (Date.now() - syncStartTime) / 1000, 's');
};

export default startDataStateSync;
