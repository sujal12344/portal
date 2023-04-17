export interface FarmStats {
    players: number;
    games: number;
    wins: number;
    earned: number;
    ducksCount: number;
    shareTokensConverted: boolean;
    shareTokensDistributed: boolean;
}

export interface IGameType {
    isActive: boolean;
    slug: string;
    title: string;
    prize: string;
    startDate: string;
    endDate: string;
    text: string;
    caption: string;
    farmsStats: {
        [key: string]: FarmStats;
    };
    wins: number;
    winsFactor: number;
    winsFactors: { [key: number]: number };
    base: number;
    subSum: number;
    budget: number;
    coefficient: number;
}
