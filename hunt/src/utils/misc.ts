import { ONE_DAY } from '../constants';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const filterLast24h = <O extends Record<string, any>, K extends keyof O>(
    array: O[],
    key: O[K] extends undefined | number | Date ? K : never,
) => {
    return array.filter((item) => {
        return new Date(item[key]) > new Date(Date.now() - ONE_DAY);
    });
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const batchEntries = (data: any[], chunkSize: number): any[] => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const batches: any[] = [];
    let i;
    let j;
    for (i = 0, j = data.length; i < j; i += chunkSize) {
        const chunk = data.slice(i, i + chunkSize);
        batches.push(chunk);
    }
    return batches;
};
