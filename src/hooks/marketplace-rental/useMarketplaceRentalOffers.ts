import { useQuery, UseQueryResult } from 'react-query';
import { useRecoilValue } from 'recoil';

import type { ICachedRentalMarketplace } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';

import auctionService from '$/services/api/auctions';
import { Filters, filtersAtomSelector } from '$/pages/MarketplaceRental/state/filters';
import useSorts from '$/pages/MarketplaceRental/hooks/useSorts';
import usePagination from '$/pages/MarketplaceRental/hooks/usePagination';
import { OrderDirection } from '$/pages/MarketplaceRental/state/sorts';

import useAuth from '../useAuth';

export const marketplaceOffersQueryKey: [string] = ['marketplace-rental-offers'];

export const getMarketplaceOffersQueryKey = (
    filters: Filters & { currentPage: number; userAddress: string },
): [string, Filters & { currentPage: number }] => [marketplaceOffersQueryKey[0], filters];

const useMarketplaceRentalOffers = (): UseQueryResult<ICachedRentalMarketplace> => {
    const filters = useRecoilValue(filtersAtomSelector);
    const { currentParam } = useSorts('orderBy');
    const { currentParam: currentPage = 1 } = usePagination('page');
    const { userAddress } = useAuth();
    const [orderBy, orderDirection] = currentParam.split(':');

    const sort = {
        orderBy,
        orderByAsc: orderDirection === OrderDirection.ASC,
    };

    return useQuery(
        getMarketplaceOffersQueryKey({ userAddress, ...filters, ...sort, currentPage }),
        () => auctionService.fetchCachedMarketplaceRental(userAddress, filters, sort, currentPage),
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMarketplaceRentalOffers;
