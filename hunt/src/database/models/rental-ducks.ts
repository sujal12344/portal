export interface RentalDucks {
    duckId: string;
    issueHeight: number;
    owner: string;
    rewardRatio: number;
    lockDuration: number;
    lockedAt: Date;
    putForRentTxId: string;
    eggProduction: number | string;
    totalCapacity: number;
    dailyLimit: number;
    rarity: number;
    huntPower: number;
}
