import type { ContractIntegerData } from './contract-data';
import type { RewardMultiplier, RewardMultiplierDuration } from '../rewards';

export type MultiplierTs =
    ContractIntegerData<`multiplier_${RewardMultiplier}_${RewardMultiplierDuration}_${string}_ts`>;

export type MultipliersEntry = MultiplierTs;
