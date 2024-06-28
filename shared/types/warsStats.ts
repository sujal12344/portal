export interface OracleName {
    type: string;
    key: string;
    value: string;
}

export interface Lap {
    _id: string;
    startDate: Date;
    endDate: Date;
    base: Number;
    budget: Number;
    coefficient: Number;
    subSum: Number;
    wins: Number;
    farmsStats: Record<string, LapItem>;

    getId: () => string;
}

export interface MonthlyLap {
    position: number;
    address: string;
    wins: number;
}

export interface LapItem {
    players: Number;
    earned: Number;
    games: Number;
    wins: Number;
    ducksCount?: number;
    name?: string;
    shareTokensConverted: Boolean;
    shareTokensDistributed: Boolean;
}

export interface LapDetail {
    farm: string;
    ducksCount: number;
    players: number;
    earned: number | null;
    games: number;
    wins: number;
    name: string;
}

export interface ObjLapItem {
    id: string;
    stats: LapItem;
}

export interface Player {
    address: string;
    farm?: string;
    farmContract: string;
    earned: number;
    calculatedReward: number;
    draws: number;
    wins: number;
    loses: number;
}
