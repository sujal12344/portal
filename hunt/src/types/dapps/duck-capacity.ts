import type { ContractIntegerData, ContractStringData } from './contract-data';

export type AdditionalCapacity = ContractIntegerData<`added_capacity_${string}`>;
export type AdditionalCapacityDebugData = ContractStringData<`added_capacity_${string}_debug_${number}`>;

export type AdditionalCapacityEntry = AdditionalCapacity | AdditionalCapacityDebugData;
