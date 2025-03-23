/* eslint-disable @typescript-eslint/no-explicit-any */
import { beforeEach, describe, expect, it } from '@jest/globals';

import IndexedSet from './IndexedSet';
import {
    addEntry,
    addEntryToIndex,
    getEntries,
    hash,
    hashObject,
    removeEntries,
    removeEntry,
    removeEntryFromIndex,
} from './utils';

const entry1 = { assetId: 'assetId1', address: 'address1', name: 'name1' };
const entry2 = { assetId: 'assetId2', address: 'address1', name: 'name2' };
const entry3 = { assetId: 'assetId3', address: 'address2', name: 'name2' };
const entry4 = { assetId: 'assetId4', address: 'address2', name: 'name3' };
const entry5 = { assetId: 'assetId1', address: 'address1', name: 'name1' };

describe('IndexedSet/utils', () => {
    describe('hash', () => {
        it('should return the same hash for same string', async () => {
            const hash1 = hash('123');
            const hash2 = hash('123');
            expect(hash1).toBe(hash2);
        });

        it('should return different hash for different strings', async () => {
            const hash1 = hash('123');
            const hash2 = hash('1234');
            expect(hash1).not.toBe(hash2);
        });
    });

    describe('hashObject', () => {
        it('should return the same hash for the same object', async () => {
            const obj = { assetId: 'assetId' };
            const hash1 = hashObject(obj);
            const hash2 = hashObject(obj);
            expect(hash1).toBe(hash2);
        });

        it('should return the same hash for similar object', async () => {
            const hash1 = hashObject({ assetId: 'assetId1' });
            const hash2 = hashObject({ assetId: 'assetId1' });
            expect(hash1).toBe(hash2);
        });

        it('should return the same hash for any different objects', async () => {
            const hash1 = hashObject({ assetId: 'assetId1' });
            const hash2 = hashObject({ assetId: 'assetId2' });
            expect(hash1).not.toBe(hash2);
        });

        it('should return the same hash even if object properties are in different order', async () => {
            const hash1 = hashObject({ assetId: 'assetId1', address: 'address1' });
            const hash2 = hashObject({ address: 'address1', assetId: 'assetId1' });
            expect(hash1).toBe(hash2);
        });
    });

    describe('addEntryToIndex', () => {
        it('should add entry to record', () => {
            const record = { keys: new Map(), value: new Set<string>() };
            const hash = '9644c61c';

            addEntryToIndex(record, entry1, hash);

            expect(record.value.size).toBe(1);
            expect(record.keys.size).toBe(3);
            expect([...record.value]).toEqual([hash]);

            const keys = [...record.keys.keys()];

            expect(keys).toContain('assetId');
            expect(keys).toContain('address');
            expect(keys).toContain('name');

            expect(record.keys.get('assetId')?.get('assetId1')).toBeDefined();
            expect(record.keys.get('address')?.get('address1')).toBeDefined();
            expect(record.keys.get('name')?.get('name1')).toBeDefined();
            expect(record.keys.get('unknown')).not.toBeDefined();
            expect(record.keys.get('name')?.get('unknown')).not.toBeDefined();

            expect(record.keys.get('assetId').get('assetId1').value?.size).toBe(1);
            expect(record.keys.get('address').get('address1').value?.size).toBe(1);
            expect(record.keys.get('name').get('name1').value?.size).toBe(1);

            const [entry] = record.keys.get('assetId').get('assetId1').value;
            expect(entry).toBe(hash);

            const assetIdKeys = record.keys.get('assetId').get('assetId1').keys;
            expect(assetIdKeys.get('address').get('address1')).toBeDefined();
            expect(assetIdKeys.get('name').get('name1')).toBeDefined();
            expect(assetIdKeys.get('assetId')).not.toBeDefined();

            const [sameEntry] = assetIdKeys.get('address').get('address1').value;

            expect(sameEntry).toBe(hash);

            const assetIdAddressKeys = assetIdKeys.get('address').get('address1').keys;
            expect(assetIdAddressKeys.get('name').get('name1')).toBeDefined();
            expect(assetIdAddressKeys.get('assetId')).not.toBeDefined();
            expect(assetIdAddressKeys.get('address')).not.toBeDefined();

            const [stillTheSameEntry] = assetIdAddressKeys.get('name').get('name1').value;

            expect(stillTheSameEntry).toBe(hash);
        });

        it('should add only one entry if multiple with same hash added', () => {
            const record = { keys: new Map(), value: new Set<string>() };
            const hash = '9644c61c';

            addEntryToIndex(record, entry1, hash);
            addEntryToIndex(record, entry2, hash);
            addEntryToIndex(record, entry3, hash);

            expect(record.value.size).toBe(1);
            expect([...record.value]).toEqual([hash]);
        });

        it('should add multiple if different hashes added', () => {
            const record = { keys: new Map(), value: new Set<string>() };
            const hash1 = '9644c61c1';
            const hash2 = '9644c61c2';
            const hash3 = '9644c61c3';

            addEntryToIndex(record, entry1, hash1);
            addEntryToIndex(record, entry1, hash2);
            addEntryToIndex(record, entry1, hash3);

            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').size).toBe(1);
            expect(record.keys.get('address').size).toBe(1);
            expect(record.keys.get('name').size).toBe(1);
            expect([...record.value]).toEqual([hash1, hash2, hash3]);
        });

        it('should add multiple if different hashes added', () => {
            const record = { keys: new Map(), value: new Set<string>() };
            const hash1 = '9644c61c1';
            const hash2 = '9644c61c2';
            const hash3 = '9644c61c3';

            addEntryToIndex(record, entry1, hash1);
            addEntryToIndex(record, entry2, hash2);
            addEntryToIndex(record, entry3, hash3);

            expect(record.value.size).toBe(3);
            expect([...record.value]).toEqual([hash1, hash2, hash3]);
            expect(record.keys.get('assetId').size).toBe(3);
            expect(record.keys.get('address').size).toBe(2);
            expect(record.keys.get('name').size).toBe(2);
        });
    });

    describe('addEntry', () => {
        const pile = new Map();
        const record = { value: new Set<any>(), keys: new Map() };

        beforeEach(() => {
            pile.clear();
            record.keys = new Map();
            record.value = new Set();
        });

        it('should add one entry if one added', () => {
            addEntry(entry1, pile, record);
            expect(pile.size).toBe(1);
            expect([...pile.values()]).toEqual([entry1]);
            expect(record.value.size).toBe(1);
            expect(record.keys.size).toBe(3);
        });

        it('should add one entry if multiple equal ones added', () => {
            addEntry({ asset: 'asset1' }, pile, record);
            addEntry({ asset: 'asset1' }, pile, record);
            addEntry({ asset: 'asset1' }, pile, record);

            expect(pile.size).toBe(1);
            expect([...pile.values()]).toEqual([{ asset: 'asset1' }]);
            expect(record.value.size).toBe(1);
            expect(record.keys.size).toBe(1);
        });

        it('should add multiple entries if different ones added', () => {
            addEntry(entry1, pile, record);
            addEntry(entry2, pile, record);
            addEntry(entry3, pile, record);

            expect(pile.size).toBe(3);
            expect([...pile.values()]).toEqual([entry1, entry2, entry3]);
            expect(record.value.size).toBe(3);
            expect(record.keys.size).toBe(3);
        });
    });

    describe('getEntries', () => {
        const pile = new Map();
        const record = { value: new Set<any>(), keys: new Map() };

        beforeEach(() => {
            pile.clear();
            record.keys = new Map();
            record.value = new Set();
            addEntry(entry1, pile, record);
            addEntry(entry2, pile, record);
            addEntry(entry3, pile, record);
            addEntry(entry4, pile, record);
        });

        it('should return entries with given query', () => {
            {
                const entries = getEntries(record, pile, { assetId: 'assetId1' });
                expect(entries.length).toBe(1);
                expect(entries[0]).toBe(entry1);
            }
            {
                const entries = getEntries(record, pile, { assetId: 'assetId2' });
                expect(entries.length).toBe(1);
                expect(entries[0]).toBe(entry2);
            }
            {
                const entries = getEntries(record, pile, { address: 'address1' });
                expect(entries.length).toBe(2);
                expect(entries[0]).toBe(entry1);
                expect(entries[1]).toBe(entry2);
            }
            {
                const entries = getEntries(record, pile, { name: 'name2' });
                expect(entries.length).toBe(2);
                expect(entries[0]).toBe(entry2);
                expect(entries[1]).toBe(entry3);
            }
        });

        it('should return empty array if no entry with given query exists', () => {
            expect(getEntries(record, pile, { assetId: 'assetId10' }).length).toBe(0);
        });

        it('should return empty array if empty query given', () => {
            expect(getEntries(record, pile, {}).length).toBe(0);
        });

        it('should return array with one exact entry if every prop is present', () => {
            const entries = getEntries(record, pile, { assetId: 'assetId1', address: 'address1', name: 'name1' });
            expect(entries.length).toBe(1);
            expect(entries[0]).toBe(entry1);
        });

        it('should return the empty array if unrelated props present', () => {
            expect(getEntries(record, pile, { assetId: 'assetId1', unrelated: 'prop' }).length).toBe(0);
            expect(getEntries(record, pile, { assetId: 'assetId1', unrelated: null }).length).toBe(0);
            expect(getEntries(record, pile, { assetId: 'assetId1', unrelated: undefined }).length).toBe(0);
        });

        it('should return the latest added entry if two equal entries added', () => {
            addEntry(entry5, pile, record);
            const entries = getEntries(record, pile, { assetId: 'assetId1' });
            expect(entries.length).toBe(1);
            expect(entries[0]).toBe(entry5);
            expect(entries[0]).not.toBe(entry1);
            expect(entries[0]).toEqual(entry1);
        });
    });

    describe('removeEntryFromIndex', () => {
        const record = { value: new Set<any>(), keys: new Map() };

        beforeEach(() => {
            record.keys = new Map();
            record.value = new Set();
            addEntryToIndex(record, entry1, 'hash1');
            addEntryToIndex(record, entry2, 'hash2');
            addEntryToIndex(record, entry3, 'hash3');
            addEntryToIndex(record, entry4, 'hash4');
        });

        it('should remove index of one entry', () => {
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(4);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(1);
            removeEntryFromIndex(record, entry1, 'hash1');
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(0);
        });
    });

    describe('removeEntry', () => {
        const pile = new Map();
        const record = { value: new Set<any>(), keys: new Map() };

        beforeEach(() => {
            pile.clear();
            record.keys = new Map();
            record.value = new Set();
            addEntry(entry1, pile, record);
            addEntry(entry2, pile, record);
            addEntry(entry3, pile, record);
            addEntry(entry4, pile, record);
        });

        it('should remove entry from record', () => {
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(4);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(1);
            expect(pile.size).toBe(4);
            removeEntry(record, pile, entry1);
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(0);
            expect(pile.size).toBe(3);
        });

        it('should remove entry from record if equal entry passed', () => {
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(4);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(1);
            expect(pile.size).toBe(4);
            removeEntry(record, pile, entry5);
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(0);
            expect(pile.size).toBe(3);
        });

        it('should not remove entry from record if incomplete entry passed', () => {
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(4);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(1);
            expect(pile.size).toBe(4);
            removeEntry(record, pile, { assetId: 'assetId1' });
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(4);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(1);
            expect(pile.size).toBe(4);
        });
    });

    describe('removeEntries', () => {
        const pile = new Map();
        const record = { value: new Set<any>(), keys: new Map() };

        beforeEach(() => {
            pile.clear();
            record.keys = new Map();
            record.value = new Set();
            addEntry(entry1, pile, record);
            addEntry(entry2, pile, record);
            addEntry(entry3, pile, record);
            addEntry(entry4, pile, record);
        });

        it('should remove entry from record if entry passed', () => {
            removeEntries(record, pile, entry1);
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(0);
            expect(pile.size).toBe(3);
        });

        it('should remove matched entries if incomplete query passed', () => {
            removeEntries(record, pile, { assetId: 'assetId1' });
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(3);
            expect(record.keys.get('assetId').get('assetId1').keys.size).toEqual(2);
            expect(record.keys.get('assetId').get('assetId1').value.size).toEqual(0);
            expect(pile.size).toBe(3);

            removeEntries(record, pile, { address: 'address2' });
            expect(record.keys.size).toBe(3);
            expect(record.value.size).toBe(1);
            expect(record.keys.get('address').get('address2').keys.size).toEqual(2);
            expect(record.keys.get('address').get('address2').value.size).toEqual(0);
            expect(pile.size).toBe(1);
        });
    });
});

describe('IndexedSet', () => {
    it('should create empty instance if no params passed', () => {
        const indexedSet = new IndexedSet();
        // @ts-expect-error Property 'pile' does not exist on type 'IndexedSet'.
        expect(indexedSet.pile.size).toBe(0);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.value.size).toBe(0);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.keys.size).toBe(0);
    });

    it('should create predefined set if array of entries passed', () => {
        const indexedSet = new IndexedSet([entry1, entry2, entry3]);
        // @ts-expect-error Property 'pile' does not exist on type 'IndexedSet'.
        expect(indexedSet.pile.size).toBe(3);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.value.size).toBe(3);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.keys.size).toBe(3);
    });

    it('should be able to add entries with add method', () => {
        const indexedSet = new IndexedSet();
        indexedSet.add(entry1);
        indexedSet.add(entry2);
        indexedSet.add(entry3);
        // @ts-expect-error Property 'pile' does not exist on type 'IndexedSet'.
        expect(indexedSet.pile.size).toBe(3);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.value.size).toBe(3);
        // @ts-expect-error Property 'index' does not exist on type 'IndexedSet'.
        expect(indexedSet.index.keys.size).toBe(3);
    });

    it('should result the same state if add entries in constructor and with add method', () => {
        const indexedSet1 = new IndexedSet([entry1, entry2, entry3]);
        const indexedSet2 = new IndexedSet();
        indexedSet2.add(entry1);
        indexedSet2.add(entry2);
        indexedSet2.add(entry3);

        expect(indexedSet1).toEqual(indexedSet2);
    });

    it('should increment size on adding entries', () => {
        const indexedSet = new IndexedSet();
        expect(indexedSet.size).toBe(0);
        indexedSet.add(entry1);
        expect(indexedSet.size).toBe(1);
        indexedSet.add(entry2);
        expect(indexedSet.size).toBe(2);
    });

    it('should decrement size on removing entries', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);
        expect(indexedSet.size).toBe(2);
        indexedSet.delete(entry1);
        expect(indexedSet.size).toBe(1);
        indexedSet.delete(entry2);
        expect(indexedSet.size).toBe(0);
    });

    it('should return all matching entries with get method', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);
        const result1 = indexedSet.get({ assetId: 'assetId1' });

        expect(result1.length).toBe(1);
        expect(result1[0]).toBe(entry1);

        const result2 = indexedSet.get({ address: 'address1' });

        expect(result2.length).toBe(2);
        expect(result2[0]).toBe(entry1);
        expect(result2[1]).toBe(entry2);
    });

    it('should return empty array if non-matching query passed', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);
        const result = indexedSet.get({ assetId: 'assetId10' });

        expect(result.length).toBe(0);
    });

    it('should return empty array if passed query with extra props', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);
        const result = indexedSet.get({ assetId: 'assetId1', extra: 'prop' });

        expect(result.length).toBe(0);
    });

    it('should rewrite indexes with new entry if passed equal object', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);
        indexedSet.add(entry5);

        expect(indexedSet.size).toBe(2);

        const result = indexedSet.get({ assetId: 'assetId1' });

        expect(result.length).toBe(1);
        expect(result[0]).toBe(entry5);
        expect(result[0]).not.toBe(entry1);
        expect(result[0]).toEqual(entry1);
    });

    it('should remove matching entries with delete method', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);

        indexedSet.delete({ assetId: 'assetId1' });

        expect(indexedSet.size).toBe(1);
        expect(indexedSet.get({ assetId: 'assetId1' }).length).toBe(0);
        expect(indexedSet.get({ address: 'address1' }).length).toBe(1);

        indexedSet.delete({ address: 'address1' });

        expect(indexedSet.size).toBe(0);
        expect(indexedSet.get({ address: 'address1' }).length).toBe(0);
    });

    it('should return all entries if called values method', () => {
        const indexedSet = new IndexedSet([entry1, entry2]);

        expect(indexedSet.values()).toStrictEqual([entry1, entry2]);

        indexedSet.add(entry3);

        expect(indexedSet.values()).toStrictEqual([entry1, entry2, entry3]);

        indexedSet.delete(entry2);

        expect(indexedSet.values()).toStrictEqual([entry1, entry3]);
    });
});
