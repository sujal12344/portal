import type { ContractStringData, ContractIntegerData } from './contract-data';

export type ArtefactOwner = ContractStringData<`ART-${string}_${string}_owner`>;
export type LastUnstakeHeight = ContractIntegerData<`ART-${string}_${string}_unstake_height`>;
export type AdditionalFeedLimit = ContractIntegerData<`limit_${string}`>;

export type AccountBoostersEntry = ArtefactOwner | LastUnstakeHeight | AdditionalFeedLimit;
