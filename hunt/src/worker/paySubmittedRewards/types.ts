import { IGoldenEgg } from '../../config/types';

export type IGoldenEggWithId = IGoldenEgg & { _id: string };
export type IReferrerWithId = { address: string; amount: number } & { _id: string };

export interface PayUserSubmittedRewardsData {
    huntEggRewardId: string;
    paymentsData: Array<[string, IGoldenEggWithId[]]>;
    totalEggsCount: number;
    eggIds: any;
    groupedByReferrerAddressWithValue: Array<[string, IReferrerWithId[]]>;
    payments: any;
}
