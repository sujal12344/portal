export type AsyncState<V> = {
    value: V | undefined;
    set: (value: V) => Promise<void> | void;
    isLoading: boolean;
};
