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
    lockedInGame?: any;

    world?: Worlds;
    toClaim?: number;

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    rarity?: any;
}

export interface DuckDetails extends Asset {
    canBreed?: boolean;
    eggSell?: boolean;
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
export interface Nft {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: string;
    originTransactionId: string;
}

export interface NftLocks {
    dApp: string;
    assetId: string;
    lockedTill: number | null;
}

export interface DuckConnection {
    duckId: string;
    assetId: string;
    type: string;
    boostValue: number;
    item: Nft;
}

export interface IDuckDetailsV2 {
    assetId: string;
    oldRarity: number;
    rarity: number;
    canBreed: boolean;
    offspring: string | null;
    parents: string[];
    issueNumber: number;
    achievements: string[];
    grownFrom: string | null;
    // auction?: AuctionData;
    genotype: string;
    issueHeight: number;
    createdAt: string;
    issuer: string;
    name: string;
    originTransactionId: string;
    type: string;
    owner: string;
    exists: boolean;
    connections: DuckConnection[];
    locks: NftLocks[];
    farmingParams?: {
        withdrawnAmount?: number;
        estimatedFarmingPower?: number;
        lastCheckFarmedAmount?: number;
        globalFarmingPower?: number;
        stakedBefore?: boolean;
        toClaim?: number;
        claimed?: number;
    };
    veggFarmingParams?: {
        globalFarmingPower: number;
        stakedBefore: boolean;
        toClaim: number;
        globalInterest: number;
        assetInterest: number;
        claimed: number;
    };
    farmingPower?: number;
    veggFarmingPower?: number;
    eggProduction?: string;
    basePower?: number;
    veggBasePower?: number;
}

export interface HuntDuckDetails extends DuckDetails {
    huntDailyCapacity: number;
    huntTotalCapacity: number;
    huntPower: number;
}

export interface DuckProps {
    assetId: string;
    huntRarity: number;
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
