import Cache from './Cache';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
class CacheMap<K extends keyof any = string, D = any> {
    private map = new Map<K, Cache<D>>();
    private readonly ttl: number;

    readonly [Symbol.toStringTag] = '[object CacheMap]';

    get size(): number {
        return [...this.map.values()].reduce((size, cache) => (cache.data !== null ? size + 1 : size), 0);
    }
    /**
     *
     * @param {object} [options]
     * @property {number} [options.ttl] time to live
     */
    constructor(options: { ttl?: number } = {}) {
        this.ttl = options.ttl || 0;
    }

    has(key: K): boolean {
        return this.map.get(key)?.data != null;
    }

    get(key: K): D | undefined {
        return this.map.get(key)?.data ?? undefined;
    }

    set(key: K, data: D) {
        this.map.get(key)?.destroy();
        const cache = new Cache<D>({ ttl: this.ttl });
        cache.data = data;
        this.map.set(key, cache);

        return this;
    }

    delete(key: K) {
        const has = this.map.has(key);

        if (has) {
            this.map.get(key)?.destroy();
            this.map.delete(key);
        }

        return has;
    }

    clear() {
        this.map.forEach((_, key) => {
            this.delete(key);
        });
    }

    getOr(key: K, cb: (key: K) => D): D {
        if (this.has(key)) {
            return this.get(key)!;
        }
        const res = cb(key);

        this.set(key, res);

        return res;
    }

    values(): D[] {
        return [...this.map.values()].reduce((list, cache) => {
            if (cache.data) {
                list.push(cache.data);
            }
            return list;
        }, []);
    }

    entries(): Array<[K, D]> {
        return [...this.map.entries()].reduce((entries, [key, cache]) => {
            if (cache.data) {
                entries.push([key, cache.data]);
            }
            return entries;
        }, []);
    }

    toRecord() {
        return [...this.map.entries()].reduce(
            (record, [key, cache]) => {
                if (cache.data) {
                    record[key] = cache.data;
                }
                return record;
            },
            {} as Record<K, D>,
        );
    }
}

export default CacheMap;
