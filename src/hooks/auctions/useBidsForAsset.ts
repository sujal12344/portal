import { useQuery } from '@tanstack/react-query';

import auctionService from '$/services/api/auctions';

export const bidsForAssetQueryKey = (nftId: assetId): string[] => ['bids-for-asset', nftId];

const useBidsForAsset = (nftId: assetId) =>
    useQuery({
        queryKey: bidsForAssetQueryKey(nftId),
        queryFn: async () => auctionService.fetchBidsForAsset(nftId),
        staleTime: Infinity,
    });

export default useBidsForAsset;
