import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { ICachedRentalMarketplaceV2 } from '$shared/types/marketplaces';

import auctionService from '$/services/api/auctions';

import useAuth from '../useAuth';

const getMarketplaceMyRentedDucksKey = () => ['marketplace-rental-offers', 'my-ducks'];

const useMarketplaceMyRentedDucks = (): UseQueryResult<ICachedRentalMarketplaceV2> => {
    const { userAddress } = useAuth();
    return useQuery(
        getMarketplaceMyRentedDucksKey(),
        async () => auctionService.fetchCachedMarketplaceRentalMyDucks(userAddress),
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMarketplaceMyRentedDucks;
