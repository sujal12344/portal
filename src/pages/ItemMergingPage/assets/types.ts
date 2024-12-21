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
    baseItem: string;
    prize: string;
    assetId: string;
    assetValue: number;
    secondaryItem?: string;
    secondaryItemAmount?: number;
    genValue?: number;
    ducklingsPercent?: number;
};

export interface PropsType {
    baseItem: string;
    price: number;
    amount: number;
    asset: string;
    endItem: string;
    ducklingsPercent?: number;
    genValue?: number;
    secondaryItem?: string;
    secondaryItemAmount?: number;
}
