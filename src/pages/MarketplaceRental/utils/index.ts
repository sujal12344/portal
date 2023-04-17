import { GENERATIONS } from '$shared/constants';

import { EMarketplaceSorting } from '../types';

const { REWARD_RATIO } = EMarketplaceSorting;

// eslint-disable-next-line import/prefer-default-export
export const getOrderBy = (): EMarketplaceSorting => REWARD_RATIO;

export const getDuckRentFee = (rentFee: number, generation = 'G'): number => {
    const fee = (GENERATIONS.indexOf(generation) + 1) * rentFee;
    return fee;
};
