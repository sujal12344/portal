import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import {
    ICachedMarketplaceAnimalV2,
    ICachedMarketplaceDuckV2,
    ICachedMarketplaceTurtleV2,
} from '$shared/types/marketplaces';

import usePrice from '$/hooks/exchangers/usePrice';

import filtersAtom from '../state/filters';
import { EDealTypes, EStrategies } from '../types';
import getDefaultFilters from '../utils/filters';
import useFilters from './useFilters';

const { FARMING, COLLECTION, DUCK_HUNT } = EStrategies;

type TFilteredOffers = ICachedMarketplaceAnimalV2 | ICachedMarketplaceDuckV2 | ICachedMarketplaceTurtleV2;

const useFilteredOffers = (items: TFilteredOffers[] | undefined): TFilteredOffers[] => {
    const [filters] = useRecoilState(filtersAtom);
    const { currentParam: currentStrategy } = useFilters('strategy');
    const { currentParam: dealType } = useFilters('dealType');

    const isAuction = dealType === EDealTypes.AUCTION;

    const { price: toEggs } = usePrice('WAVES/EGG');
    const filteredByStrategy = useMemo(
        () =>
            items?.filter(({ strategy }) => {
                const { collection, farming, estBuyback, duckHunt: { eggsPerDay } = {} } = strategy;
                switch (currentStrategy) {
                    case FARMING: {
                        return isAuction ? farming && estBuyback : farming;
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
