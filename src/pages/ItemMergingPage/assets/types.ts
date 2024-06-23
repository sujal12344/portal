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
    url: string;
    quantityOwned: number;
    itemUsed: string;
    amountNeeded: number;
};

export type RecipeDataProps = {
    name: string;
    amount: number;
    assetId: string;
    assetValue: number;
    prize: string;
};
