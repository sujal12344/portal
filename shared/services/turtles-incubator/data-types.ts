import type { ContractIntegerData, ContractStringData } from '../../types';

export type LastTurtlesPrice = ContractIntegerData<'turtle_last_price'>;

export type GenotypeAmount = ContractIntegerData<`stats_TRTL-${string}-${string}_amount`>;

export type TurtleId = ContractStringData<`${addressId}_${txId}_di`, turtleId>;
export type HatchingStatus = ContractStringData<
    `${addressId}_${txId}_status`,
    'HATCHING_STARTED' | 'HATCHING_FINISHED'
>;
export type HatchingFinishHeight = ContractIntegerData<`${addressId}_${txId}_fh`, blocksHeight>;
