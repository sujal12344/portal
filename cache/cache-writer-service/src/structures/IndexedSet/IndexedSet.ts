import type { FlatObject, IndexedRecord, Primitive } from './types';
import { addEntry, getEntries, removeEntries } from './utils';

class IndexedSet<T extends FlatObject> {
    protected index: IndexedRecord<T> = { value: new Set(), keys: new Map() };
    protected pile: Map<string, T> = new Map();

    constructor(data: T[] = []) {
        data.forEach((entry) => this.add(entry));
    }

    get size(): number {
        return this.index.value.size;
    }

    add(entry: T): this {
        addEntry(entry, this.pile, this.index);
        return this;
    }

    get(query: Partial<T>): T[] {
        return getEntries(this.index, this.pile, query);
    }

    has(query: Partial<T>): boolean {
        const set = this.get(query);
        return set.length !== 0;
    }

    delete(query: Partial<T>): this {
        removeEntries(this.index, this.pile, query);
        return this;
    }

    clear(): this {
        this.index = { value: new Set(), keys: new Map() };
        return this;
    }

    forEach(callback: (value: T) => void): void {
        this.pile.forEach((value) => callback(value));
    }

    values(): T[] {
        return [...this.pile.values()];
    }

    keys(): Primitive[] {
        return [...this.index.keys.keys()];
    }
}

export default IndexedSet;
