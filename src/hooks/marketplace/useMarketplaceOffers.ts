import { useQuery, UseQueryResult } from 'react-query';

import type { ICachedMarketplace } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';

import auctionService from '$/services/api/auctions';

export const marketplaceOffersQueryKey = ['marketplace-offers'];

const useMarketplaceOffers = (): UseQueryResult<ICachedMarketplace> =>
    useQuery(marketplaceOffersQueryKey, () => auctionService.fetchCachedMarketplace(), {
        staleTime: ONE_MINUTE,
    });

export default useMarketplaceOffers;
