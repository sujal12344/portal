export enum SortedByEnum {
    PER_DAY = 'PER_DAY',
    TOTAL = 'TOTAL',
    PRICE = 'PRICE',
}

export const options = [
    {
        name: SortedByEnum.PER_DAY,
        title: 'Per Day',
    },
    {
        name: SortedByEnum.TOTAL,
        title: 'Total',
    },
    {
        name: SortedByEnum.PRICE,
        title: 'Price',
    },
];
