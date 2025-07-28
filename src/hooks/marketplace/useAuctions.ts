import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { AuctionData } from '$shared/types/auctions';

import cacheService from '$/services/api/cache';

const auctionsMarketplaceQueryKey = (auctionIds: string[]) => ['auctions-marketplace', auctionIds.flat()];

const useAuctions = (auctionIds: string[], searchAny = true): UseQueryResult<Array<AuctionData & { type: string }>> =>
    useQuery(auctionsMarketplaceQueryKey(auctionIds), async () => cacheService.fetchAuctions(auctionIds), {
        staleTime: ONE_MINUTE,
        enabled: searchAny || (!searchAny && auctionIds.length > 0),
        keepPreviousData: true,
    });

export default useAuctions;
