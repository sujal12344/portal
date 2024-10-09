export const exists = <T>(val: T | undefined | null | void | never): val is T => val != null;

export const isAddress = (address: string) =>
    address.startsWith('3P') || address.startsWith('3M') || address.startsWith('3N');
