import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { IAuctionBidForAsset } from '$shared/types';

import auctionService from '$/services/api/auctions';

export const bidsForAssetQueryKey = (nftId: assetId): string[] => ['bids-for-asset', nftId];

const useBidsForAsset = (nftId: assetId): UseQueryResult<IAuctionBidForAsset[], Error> =>
    useQuery<IAuctionBidForAsset[], Error>({
        queryKey: bidsForAssetQueryKey(nftId),
        queryFn: async () => auctionService.fetchBidsForAsset(nftId),
        staleTime: Infinity,
    });

export default useBidsForAsset;
