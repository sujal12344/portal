export type EggsData = {
    totalCirculatingEggs: number;
    maxEggsSupply: number;
};

type CraftDataProps = {
    totalCrafted: number;
    totalBurned: number;
    createdItems: {
        [key: string]: number;
    };
    burnedItems: {
        [key: string]: number;
    };
};

export type CraftData = {
    allTime: CraftDataProps;
    lastMonth: CraftDataProps;
    today: CraftDataProps;
};
