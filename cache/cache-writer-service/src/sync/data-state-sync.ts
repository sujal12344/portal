import type { IDataStateApi } from 'waves-grpc-services-client';

import { getSuffixesForKey } from '../../../cache-common/utils';
import { OneContractStateKeyModel } from '../../../cache-common/models';
import sentryLoggerService, { log, rollbarLoggerService, SentryLoggingTags } from '../services/logger';

const syncStateFromScratch = async (address: string, dataEntriesApi: IDataStateApi): Promise<void> => {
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
        sentryLoggerService.captureException(e, {
            tags: { [SentryLoggingTags.BU]: true },
            extra: { address, message: `Cannot download state of the contract ${address}` },
        });
        await syncStateFromScratch(address, dataEntriesApi);
    }
};

const startDataStateSync = async (accountsApi: IDataStateApi, addressesToCache: string[]) => {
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
