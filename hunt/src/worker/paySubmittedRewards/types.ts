import { IGoldenEgg } from '../../config/types';

export type IGoldenEggWithId = IGoldenEgg & { _id: string };

export interface PayUserSubmittedRewardsData {
    huntEggRewardId: string;
    paymentData: Array<[string, IGoldenEggWithId[]]>;
    totalEggsCount: number;
}
