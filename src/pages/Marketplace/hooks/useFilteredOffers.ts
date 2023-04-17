import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { ICachedMarketplaceDuck } from '$shared/types';

import usePrice from '$/hooks/exchangers/usePrice';

import filtersAtom from '../state/filters';
import getDefaultFilters from '../utils/filters';
import { EDealTypes, EStrategies, IWithDuckParams, WithUsdAuctionData } from '../types';
import useFilters from './useFilters';

const { FARMING, METARACE, COLLECTION, DUCK_HUNT } = EStrategies;

type TFilteredOffers = ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams;

const useFilteredOffers = (
    items: TFilteredOffers[] | undefined,
): Array<ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams> => {
    const [filters] = useRecoilState(filtersAtom);
    const { currentParam: currentStrategy } = useFilters('strategy');
    const { currentParam: dealType } = useFilters('dealType');

    const isAuction = dealType === EDealTypes.AUCTION;

    const toEggs = usePrice('WAVES/EGG');

    const filteredByStrategy = useMemo(
        () =>
            items?.filter(({ strategy }) => {
                const { collection, farming, estBuyback, metaRace, duckHunt: { eggsPerDay } = {} } = strategy;

                switch (currentStrategy) {
                    case FARMING: {
                        return isAuction ? farming && estBuyback : farming;
                    }

                    case METARACE: {
                        return metaRace;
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
