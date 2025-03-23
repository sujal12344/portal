import { createHash } from 'node:crypto';
import type { FlatObject, IndexedDataValue, IndexedRecord } from './types';

export const hash = (val: string): string => {
    return createHash('SHA512').update(val).digest('hex');
};

export const hashObject = (obj: FlatObject): string => {
    return hash(
        Object.entries(obj)
            .sort(([k1], [k2]) => k2.localeCompare(k1))
            .reduce((res, [key, value]) => res + `${key}::${value}`, ''),
    );
};

export function getEntries<T extends FlatObject, IRecord extends IndexedRecord<T>>(
    record: IRecord,
    pile: Map<string, T>,
    query: Partial<T>,
): T[] {
    const entries = Object.entries(query);

    if (entries.length === 0) {
        return [];
    }

    const set = entries.reduce<IndexedRecord<T> | undefined>(
        (rec, [key, value]): IndexedRecord<T> => rec?.keys?.get(key)?.get(value),
        record,
    )?.value;

    return [...(set?.values() ?? [])].map((hash) => pile.get(hash));
}

export const addEntryToIndex = <T extends FlatObject, IRecord extends IndexedRecord<T>>(
    indexRecord: IRecord,
    entry: T,
    hash: string,
    prev: Partial<T> = {},
): IRecord => {
    const props = Object.getOwnPropertyNames(entry).filter((prop) => !(prop in prev));

    if (props.length === 0) {
        indexRecord.value.add(hash);
        return indexRecord;
    }

    const isNotCorrect = Object.entries(prev).some(([key, value]) => entry[key] !== value);

    if (isNotCorrect) {
        return;
    }

    props.forEach((prop) => {
        const value = entry[prop];
        const map: IndexedDataValue<T> = indexRecord.keys.get(prop) ?? new Map();
        const obj: IndexedRecord<T> = map.get(value) ?? { value: new Set(), keys: new Map() };

        indexRecord.keys.set(prop, map.set(value, addEntryToIndex(obj, entry, hash, { ...prev, [prop]: value })));
        indexRecord.value.add(hash);
    });

    return indexRecord;
};

export const addEntry = <T extends FlatObject, IRecord extends IndexedRecord<T>>(
    entry: T,
    pile: Map<string, T>,
    indexRecord: IRecord,
): IRecord => {
    const hash = hashObject(entry);

    if (!pile.has(hash)) {
        addEntryToIndex(indexRecord, entry, hash);
    }

    pile.set(hash, entry);

    return indexRecord;
};

export function removeEntryFromIndex<T extends FlatObject, IRecord extends IndexedRecord<T>>(
    indexRecord: IRecord,
    entry: T,
    hash: string,
    prev: Partial<T> = {},
): IRecord {
    const props = Object.getOwnPropertyNames(entry).filter((prop) => !(prop in prev));

    if (props.length === 0) {
        indexRecord.value.delete(hash);
        return indexRecord;
    }

    const isNotCorrect = Object.entries(prev).some(([key, value]) => entry[key] !== value);

    if (isNotCorrect) {
        return;
    }

    props.forEach((prop) => {
        const value = entry[prop];
        const map: IndexedDataValue<T> = indexRecord.keys.get(prop) ?? new Map();
        const obj: IndexedRecord<T> = map.get(value) ?? { value: new Set(), keys: new Map() };

        indexRecord.keys.set(prop, map.set(value, removeEntryFromIndex(obj, entry, hash, { ...prev, [prop]: value })));
        indexRecord.value.delete(hash);
    });

    return indexRecord;
}

export const removeEntry = <T extends FlatObject, IRecord extends IndexedRecord<T>>(
    record: IRecord,
    pile: Map<string, T>,
    entry: T,
): IRecord => {
    const hash = hashObject(entry);

    pile.delete(hash);
    removeEntryFromIndex(record, entry, hash);

    return record;
};

export const removeEntries = <T extends FlatObject, IRecord extends IndexedRecord<T>>(
    record: IRecord,
    pile: Map<string, T>,
    query: Partial<T>,
) => {
    getEntries(record, pile, query).forEach((entry) => removeEntry(record, pile, entry));
};
