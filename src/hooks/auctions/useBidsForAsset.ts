import { useQuery, UseQueryResult } from 'react-query';

import { IAuctionBidForAsset } from '$shared/types';

import auctionService from '$/services/api/auctions';

export const bidsForAssetQueryKey = (nftId: assetId): string[] => ['bids-for-asset', nftId];

const useBidsForAsset = (nftId: assetId): UseQueryResult<IAuctionBidForAsset[]> =>
    useQuery(bidsForAssetQueryKey(nftId), async () => auctionService.fetchBidsForAsset(nftId), { staleTime: Infinity });

export default useBidsForAsset;
