export type SmartContractDataProps = {
    key: string;
    type: string;
    value: string | number | boolean;
};

export type MergeableProps = {
    prize: MergeablePrizeProps;
    item: MergeableItemProps;
    assetId: string;
    assetValue: number;
};

export type MergeablePrizeProps = {
    name: string;
    url: string;
};

export type MergeableItemProps = {
    name: string;
    secondaryItem?: string;
    genValue?: number;
    secondaryItemAmount?: number;
    ducklingsPercent?: number;
    quantityOwnedDucklings?: number;
    secondUrl?: string;
    url: string;
    secondItemImage?: string;
    quantityOwned: number;
    quantityOwnedSecondary: number;
    itemUsed: string;
    amountNeeded: number;
};

export type RecipeDataProps = {
    name: string;
    amount: number;
    assetId: string;
    baseItem: string;
    genValue?: number;
    assetValue: number;
    prize: string;
    secondaryItem?: string;
    secondaryItemAmount?: number;
    ducklingsPercent: number;
};
