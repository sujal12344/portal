import type { BalanceUpdate, DataEntryUpdate, NormalizedDataEntryUpdate } from '../types';

const normalizeDataEntry = (dataEntry?: DataEntryUpdate): NormalizedDataEntryUpdate | null =>
    dataEntry
        ? {
              key: dataEntry.key,
              address: dataEntry.address,
              value: dataEntry.value?.toString() ?? null,
              oldValue: dataEntry.oldValue?.toString() ?? null,
          }
        : null;

export const getBalanceUpdatesByAsset = (balanceUpdates: BalanceUpdate[], assetId: string): BalanceUpdate[] =>
    balanceUpdates.filter((update) => update.assetId === assetId) ?? null;

export const getNewOwnerOfAsset = (balanceUpdates: BalanceUpdate[], assetId: string): string | null => {
    const balanceUpdate = getBalanceUpdatesByAsset(balanceUpdates, assetId).find(({ before }) => before == 0);

    if (!balanceUpdate) {
        return null;
    }

    return balanceUpdate.address;
};

export const findDataEntryByKey = (key: string, dataEntries: DataEntryUpdate[]): NormalizedDataEntryUpdate | null => {
    return normalizeDataEntry(dataEntries.find((entry) => entry.key === key));
};

export const findDataEntryByMatch = (
    regexp: RegExp,
    dataEntries: DataEntryUpdate[],
): NormalizedDataEntryUpdate | null => {
    return normalizeDataEntry(dataEntries.find((entry) => regexp.test(entry.key)));
};

export const findDataEntriesByValue = (
    value: string,
    dataEntries: DataEntryUpdate[],
): NormalizedDataEntryUpdate | null => {
    return normalizeDataEntry(dataEntries.find((entry) => entry.value === value));
};

export const findAllDataEntriesByMatch = (
    regexp: RegExp,
    dataEntries: DataEntryUpdate[],
): NormalizedDataEntryUpdate[] => {
    return dataEntries.filter((entry) => regexp.test(entry.key)).map(normalizeDataEntry);
};

export const getKeyPart = (part: number) => (entry: DataEntryUpdate | undefined) =>
    (entry?.key.split('_') ?? [])[part - 1];
