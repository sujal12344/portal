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

export type NftsCreation = {
    senders: string[];
    count: number;
    functionName: string;
    dApp: string;
};

export type NftsCreationByDate = {
    allTime: NftsCreation[];
    lastMonth: NftsCreation[];
    last24h: NftsCreation[];
};

export type DuckInteractions = {
    simpleInteractions: Array<{
        count: number;
        dApp: string;
    }>;
    methodCounts: Array<{
        count: number;
        dApp: string;
        functionName: string;
    }>;
};

export type DuckInteractionsByDate = {
    allTime: DuckInteractions;
    lastMonth: DuckInteractions;
    last24h: DuckInteractions;
};
