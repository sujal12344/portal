import { useQuery, UseQueryResult } from 'react-query';

import type { ICachedRentalMarketplace } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';

import auctionService from '$/services/api/auctions';

import useAuth from '../useAuth';

export const getMarketplaceMyRentedDucksKey = () => ['marketplace-rental-offers', 'my-ducks'];

const useMarketplaceMyRentedDucks = (): UseQueryResult<ICachedRentalMarketplace> => {
    const { userAddress } = useAuth();
    return useQuery(
        getMarketplaceMyRentedDucksKey(),
        () => auctionService.fetchCachedMarketplaceRentalMyDucks(userAddress),
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMarketplaceMyRentedDucks;
