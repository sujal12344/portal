import type { RewardMultiplier, RewardMultiplierDuration } from '../rewards';
import type { ContractIntegerData } from './contract-data';

export type MultiplierTs =
    ContractIntegerData<`multiplier_${RewardMultiplier}_${RewardMultiplierDuration}_${string}_ts`>;

export type MultipliersEntry = MultiplierTs;
