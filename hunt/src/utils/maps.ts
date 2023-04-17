export function toRecord<T, K extends keyof any>(list: T[], getKey: (item: T) => K): Record<K, T>;
export function toRecord<T, K extends keyof any, V>(
    list: T[],
    getKey: (item: T) => K,
    getValue: (item: T) => V,
): Record<K, V>;
export function toRecord<T, K extends keyof any, V>(
    list: T[],
    getKey: (item: T) => K,
    getValue?: (item: T) => V,
): Record<K, any> {
    return list.reduce((record, item) => {
        const key = getKey(item);

        record[key] = getValue ? getValue(item) : item;

        return record;
    }, {} as Record<K, any>);
}
