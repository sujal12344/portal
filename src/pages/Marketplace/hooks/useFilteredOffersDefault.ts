import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { ICachedMarketplaceAnimalV2, ICachedMarketplaceTurtleV2 } from '$shared/types/marketplaces';

import usePrice from '$/hooks/exchangers/usePrice';

import filtersAtom from '../state/filters';
import getDefaultFilters from '../utils/filters';

type TFilteredOffers = ICachedMarketplaceAnimalV2 | ICachedMarketplaceTurtleV2;

const useFilteredOffersDefault = (items: TFilteredOffers[] | undefined): TFilteredOffers[] => {
    const [filters] = useRecoilState(filtersAtom);
    const { price: toEggs } = usePrice('WAVES/EGG');

    return useMemo(() => getDefaultFilters(filters, items, toEggs), [items, filters, toEggs]);
};

export default useFilteredOffersDefault;
