import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import auctionService from '$/services/api/auctions';

import useAuth from '../useAuth';

const getMarketplaceMyRentedDucksKey = () => ['marketplace-rental-offers', 'my-ducks'];

const useMarketplaceMyRentedDucks = () => {
    const { userAddress } = useAuth();
    return useQuery({
        queryKey: getMarketplaceMyRentedDucksKey(),
        queryFn: async () => auctionService.fetchCachedMarketplaceRentalMyDucks(userAddress),
        staleTime: ONE_MINUTE,
    });
};

export default useMarketplaceMyRentedDucks;
