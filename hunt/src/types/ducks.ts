export type DuckHuntParams = {
    dailyLimit: number;
    totalCapacity: number;
    rechargeBonusCapacity?: number;
    initialTotalCapacity: number;
    laidEggs: number;
    laidEggLast24h: number;
    maxRadius: number;
    canBeUnstakenAt: number;
};

export interface DuckHuntStats {
    collectedEggs: number;
    stolenEggs: number;
    totalReward: number;
}

export type WithHuntParams = {
    hunt: DuckHuntParams;
};

export type WithHuntStats = {
    stats: DuckHuntStats;
};

export type WithPartialHuntParams = {
    hunt: Partial<DuckHuntParams>;
};

enum Worlds {
    None = 'None',
    Wars = 'wars',
    Hunt = 'hunt',
}

type TArtefacts = {
    mantle?: {
        id: string;
        level: number;
    };
};

interface Asset {
    assetId: string;
    name: string;
    description: string;
    decimals: number;
    issuer: string;
    issueTimestamp: number;
    achievements?: {
        a: string[];
        n: null | number;
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eggProduction?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onFarming?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSale?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    inWars?: any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    lockedInGame?: any;

    world?: Worlds;
    toClaim?: number;

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    rarity?: any;
}

export interface DuckDetails extends Asset {
    canBreed?: boolean;
    eggSell?: boolean;
    inWars?: boolean;
    lockedInGame?: boolean;
    onFarming?: boolean;
    onSale?: boolean;
    artefacts?: TArtefacts;
    auctionId?: string;
    eggProduction?: string;
    farmingParams?: {
        withdrawnAmount?: number;
    };
    gameUnlockTime?: number;
    instantPrice?: number;
    name: string;
    owner?: string;
    perchColor?: string;
    rarity?: number;
    duckHouseType?: string;
    stakedOnDuckHouse?: string;
    startPrice?: number;
    toClaim?: number;
}

export interface HuntDuckDetails extends DuckDetails {
    huntDailyCapacity: number;
    huntTotalCapacity: number;
    huntPower: number;
}

export interface DuckProps {
    assetId: string;
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    issueNumber: number;
    achievements: string[];
    genotype: string;
    offspring?: string;
    parents?: string[];
    grownFrom?: string;
    productivity?: number;
}
