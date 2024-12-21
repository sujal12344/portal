// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toRecord<T, K extends keyof any>(list: T[], getKey: (item: T) => K): Record<K, T>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toRecord<T, K extends keyof any, V>(
    list: T[],
    getKey: (item: T) => K,
    getValue: (item: T) => V,
): Record<K, V>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toRecord<T, K extends keyof any, V>(
    list: T[],
    getKey: (item: T) => K,
    getValue?: (item: T) => V,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Record<K, any> {
    return list.reduce(
        (record, item) => {
            const key = getKey(item);

            record[key] = getValue ? getValue(item) : item;

            return record;
        },

        //eslint-disable-next-line @typescript-eslint/no-explicit-any
        {} as Record<K, any>,
    );
}
