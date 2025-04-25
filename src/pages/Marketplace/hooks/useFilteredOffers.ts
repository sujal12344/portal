import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';

import usePrice from '$/hooks/exchangers/usePrice';

import filtersAtom from '../state/filters';
import { EDealTypes, EStrategies } from '../types';
import getDefaultFilters from '../utils/filters';
import useFilters from './useFilters';

const { FARMING, COLLECTION, DUCK_HUNT } = EStrategies;

const useFilteredOffers = (items: ICachedMarketplaceDuckV2[] | undefined): ICachedMarketplaceDuckV2[] => {
    const [filters] = useRecoilState(filtersAtom);
    const { currentParam: currentStrategy } = useFilters('strategy');
    const { currentParam: dealType } = useFilters('dealType');

    const isAuction = dealType === EDealTypes.AUCTION;

    const { price: toEggs } = usePrice('WAVES/EGG');
    const filteredByStrategy = useMemo(
        () =>
            items?.filter(({ strategy }) => {
                const { collection, farming, estpayback, duckHunt: { eggsPerDay } = {} } = strategy;
                switch (currentStrategy) {
                    case FARMING: {
                        return isAuction ? farming && estpayback : farming;
                    }

                    case COLLECTION: {
                        return collection;
                    }

                    case DUCK_HUNT: {
                        return eggsPerDay;
                    }

                    default: {
                        return true;
                    }
                }
            }),
        [currentStrategy, isAuction, items],
    );

    return useMemo(() => getDefaultFilters(filters, filteredByStrategy, toEggs), [filteredByStrategy, filters, toEggs]);
};

export default useFilteredOffers;
