import { atom } from 'recoil';

import { EMarketplaceSorting } from '../types';

export type Sorts = {
    orderBy: EMarketplaceSorting;
    orderByAsc: boolean;
};

const sortsAtom = atom<Sorts>({
    key: 'marketplace.sorts',
    default: {
        orderBy: EMarketplaceSorting.HIGHEST_BID,
        orderByAsc: true,
    },
});

export default sortsAtom;
