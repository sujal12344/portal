import { useQuery, UseQueryResult } from 'react-query';
import { useRecoilValue } from 'recoil';

import { ONE_MINUTE } from '$shared/constants';
import { ICachedRentalMarketplaceV2 } from '$shared/types/marketplaces';

import usePagination from '$/pages/MarketplaceRental/hooks/usePagination';
import useSorts from '$/pages/MarketplaceRental/hooks/useSorts';
import { Filters, filtersAtomSelector } from '$/pages/MarketplaceRental/state/filters';
import { OrderDirection } from '$/pages/MarketplaceRental/state/sorts';
import auctionService from '$/services/api/auctions';

import useAuth from '../useAuth';

export const marketplaceOffersQueryKey: [string] = ['marketplace-rental-offers'];

export const getMarketplaceOffersQueryKey = (
    filters: Filters & { currentPage: number; userAddress: string },
): [string, Filters & { currentPage: number }] => [marketplaceOffersQueryKey[0], filters];

const useMarketplaceRentalOffers = (): UseQueryResult<ICachedRentalMarketplaceV2> => {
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
        async () => auctionService.fetchCachedMarketplaceRental(userAddress, filters, sort, currentPage),
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMarketplaceRentalOffers;
