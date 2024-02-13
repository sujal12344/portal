import { IGoldenEgg } from '../../config/types';

export type IGoldenEggWithId = IGoldenEgg & { _id: string };
export type IReferrerWithId = { address: string; amount: number; referred?: string } & { _id: string };

export interface PayUserSubmittedRewardsData {
    huntEggRewardId: string;
    paymentsData: Array<[string, IGoldenEggWithId[]]>;
    totalEggsCount: number;
    eggIds: any;
    groupedByReferrerAddress: Array<IReferrerWithId>;
    payments: any;
}
