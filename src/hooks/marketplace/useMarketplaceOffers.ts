import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import auctionService from '$/services/api/auctions';

export const marketplaceOffersQueryKey = ['marketplace-offers'];

const useMarketplaceOffers = () =>
    useQuery({
        queryKey: marketplaceOffersQueryKey,
        queryFn: async () => auctionService.fetchCachedMarketplace(),
        staleTime: ONE_MINUTE,
    });

export default useMarketplaceOffers;
