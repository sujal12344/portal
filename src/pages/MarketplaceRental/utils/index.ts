import { GENERATIONS_FOR_RENT_FEE } from '$shared/constants';

import { EMarketplaceSorting } from '../types';

const { REWARD_RATIO } = EMarketplaceSorting;

// eslint-disable-next-line import/prefer-default-export
export const getOrderBy = (): EMarketplaceSorting => REWARD_RATIO;

export const getDuckRentFee = (rentFee: number, generation = 'G'): number => {
    let genNum = 1;
    if (generation === 'J') {
        genNum = 8;
    } else {
        genNum = GENERATIONS_FOR_RENT_FEE.indexOf(generation) + 1;
    }
    return genNum * rentFee;
};
