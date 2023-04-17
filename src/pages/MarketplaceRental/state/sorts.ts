import { atom } from 'recoil';

import { EMarketplaceSorting } from '../types';

export enum OrderDirection {
    ASC = 'ASC',
    DESC = 'DESC',
}

export type Sorts = {
    orderBy: `${EMarketplaceSorting}:${OrderDirection}`;
};

const getDefaultValue = (): Sorts => {
    const queryString = window.location.search;
    const url = new URLSearchParams(queryString);
    const orderBy = url.get('orderBy') as Sorts['orderBy'];

    return {
        orderBy: orderBy ?? `${EMarketplaceSorting.REWARD_RATIO}:${OrderDirection.DESC}`,
    };
};

const sortsAtom = atom<Sorts>({
    key: 'marketplace_rental.sorts',
    default: getDefaultValue(),
});

export default sortsAtom;
