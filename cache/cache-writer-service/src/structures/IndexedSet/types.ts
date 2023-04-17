export type Primitive = string | number;
export type FlatObject = Record<string, Primitive>;
export type IndexedDataValue<T> = Map<Primitive, IndexedRecord<T>>;
export type IndexedData<T> = Map<Primitive, IndexedDataValue<T>>;
export type IndexedRecord<T> = { value: Set<string>; keys: IndexedData<T> };
