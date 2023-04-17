export const exists = <T>(val: T | undefined | null | void | never): val is T => val != null;
