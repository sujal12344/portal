import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { AuctionEntity } from '$shared/types/auctions';

import cacheService from '$/services/api/cache';

const auctionsMarketplaceQueryKey = ['auctions-marketplace'];

const useAuctions = (auctionIds: string[]): UseQueryResult<AuctionEntity[]> =>
    useQuery(auctionsMarketplaceQueryKey, async () => cacheService.fetchAuctions(auctionIds), {
        staleTime: ONE_MINUTE,
    });

export default useAuctions;
