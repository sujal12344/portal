export interface IPlayerStatsType {
    wins: number;
    loses: number;
    draws: number;
    selectedFarm: string; // Farm contract
    earned: number;
    winsFactor: number;
    calculatedReward: number;
}

export interface IPlayerType {
    address: string;
    autoSelectFarm: string;
    state: { [key: string]: IPlayerStatsType };
    isBanned: boolean;
    lastIp: string;

    Create(address: string): Promise<IPlayerType>;
}
