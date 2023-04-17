export const unique = <T>(args: T[]): T[] => [...new Set(args)];

export const last = <T>(list: T[]): T | null => (list.length === 0 ? null : list[list.length - 1]);
