import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import cacheService from '$/services/api/cache';

const auctionsMarketplaceQueryKey = (auctionIds: string[]) => ['auctions-marketplace', auctionIds.flat()];

const useAuctions = (auctionIds: string[], searchAny = true) =>
    useQuery({
        queryKey: auctionsMarketplaceQueryKey(auctionIds),
        queryFn: async () => cacheService.fetchAuctions(auctionIds),
        staleTime: ONE_MINUTE,
        enabled: searchAny || (!searchAny && auctionIds.length > 0),
        placeholderData: keepPreviousData,
    });

export default useAuctions;
