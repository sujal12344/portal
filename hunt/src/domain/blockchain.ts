import { Long } from '@grpc/proto-loader';
import { base58Encode } from '@waves/ts-lib-crypto';
import type {
    _waves_DataTransactionData_DataEntry,
    _waves_events_StateUpdate_DataEntryUpdate,
} from 'waves-grpc-services-client';

import type { ContractDataUpdate } from '../types';

export const transformDataEntry = (
    dataEntry: _waves_DataTransactionData_DataEntry,
): string | number | bigint | boolean | Buffer | Uint8Array | null => {
    if (dataEntry[dataEntry.value] === null) {
        return null;
    }
    if (dataEntry.value === 'int_value') {
        return typeof dataEntry.int_value === 'string'
            ? parseInt(dataEntry.int_value)
            : Long.isLong(dataEntry.int_value)
              ? BigInt(dataEntry.int_value.toString())
              : dataEntry.int_value;
    }

    if (dataEntry.value === 'bool_value') {
        return dataEntry.bool_value;
    }
    if (dataEntry.value === 'string_value') {
        return dataEntry.string_value;
    }

    return dataEntry.binary_value;
};

export const transformDataEntryUpdates = (
    dataEntryUpdates: _waves_events_StateUpdate_DataEntryUpdate[],
): ContractDataUpdate[] => {
    return dataEntryUpdates.map(({ address, data_entry_before, data_entry }) => ({
        address: base58Encode(address as Uint8Array),
        key: data_entry.key,
        value: transformDataEntry(data_entry),
        oldValue: transformDataEntry(data_entry_before),
    }));
};
