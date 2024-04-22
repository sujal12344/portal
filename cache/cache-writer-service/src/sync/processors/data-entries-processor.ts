import { base58Encode } from '@waves/ts-lib-crypto';
import type { _waves_events_StateUpdate_DataEntryUpdate, StateUpdate } from 'waves-grpc-services-client';

import type { IOneContractStateKey } from '../../../../cache-common/types';
import { getSuffixesForKey } from '../../../../cache-common/utils';
import { OneContractStateKeyModel } from '../../../../cache-common/models';

import { valueFromDataEntry } from '../../domain/converters';
import { rollbarLoggerService } from '../../services/logger';
import localCache from '../../services/local-cache';

const processDataEntries = async (stateUpdates: StateUpdate[]): Promise<void> => {
    const allDataEntries = stateUpdates.reduce(
        (acc: _waves_events_StateUpdate_DataEntryUpdate[], item) => acc.concat(item.data_entries),
        [],
    );

    if (allDataEntries.length === 0) {
        return;
    }

    const dApps = localCache.dAppsToCache;
    const collectiveFarms = localCache.collectiveFarmAddresses;

    const keysToSave: IOneContractStateKey[] = [];
    allDataEntries.forEach(({ address, data_entry }) => {
        const dappAddress = base58Encode(address);
        if (!dApps.includes(dappAddress) && !collectiveFarms.includes(dappAddress)) {
            return;
        }

        const { key } = data_entry;

        if (data_entry.hasOwnProperty('value')) {
            const typeAndValue = valueFromDataEntry(data_entry);
            rollbarLoggerService.log({
                message: `[${dappAddress}] Found interactions with Ducks dApp, key=${key}`,
                custom: {
                    originalValue: data_entry,
                    typeAndValue,
                },
            });
            const kvFormatted: IOneContractStateKey = {
                contract: dappAddress,
                key,
                ...typeAndValue,
                fullKey: `${dappAddress}-${key}`,
                suffixes: getSuffixesForKey(key),
                prefix: key.split('_')[0],
                toDelete: false,
            };
            rollbarLoggerService.log({
                message: `[${dappAddress}] Updating key ${kvFormatted.key}, value: ${kvFormatted.value}, type: ${kvFormatted.type}, [dapp=${dappAddress}]`,
                custom: {
                    dappAddress,
                    kvFormatted,
                },
            });
            keysToSave.push(kvFormatted);
        } else {
            rollbarLoggerService.log({
                message: `[${dappAddress}] Deleting key ${key}`,
                custom: {
                    dappAddress,
                    kv: data_entry,
                },
            });
            OneContractStateKeyModel.deleteOne({
                contract: dappAddress,
                key: key,
            }).exec();
        }
    });

    await OneContractStateKeyModel.cacheBatch(keysToSave);
};

export default processDataEntries;
