import type { ContractIntegerData } from './contract-data';

export type UserFedAmount = ContractIntegerData<`user_${string}_feed`>;

export type BabyDucksEntry = UserFedAmount;
