declare type integer = number & { __int__: never };

export type ContractStringData<Key extends string = string, Value extends string = string> = {
    key: Key;
    type: 'string';
    value: Value;
};

export type ContractIntegerData<Key extends string = string> = {
    key: Key;
    type: 'integer';
    value: integer;
};

export type ContractBooleanData<Key extends string = string> = {
    key: Key;
    type: 'boolean';
    value: boolean;
};

export type ContractData<Key extends string = string> =
    | ContractStringData<Key>
    | ContractIntegerData<Key>
    | ContractBooleanData<Key>;

export type DeleteContractData<Key = string> = {
    key: Key;
    type: 'string' | 'integer' | 'boolean';
    value: null;
};

export type ContractDataUpdate<Key = string> = {
    address: string;
    key: Key;
    value: string | number | bigint | boolean | Buffer | Uint8Array | null;
    oldValue: string | number | bigint | boolean | Buffer | Uint8Array | null;
};
