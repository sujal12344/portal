import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import { urlString } from '$shared/utils';
import { AuctionData } from '$shared/types/auctions';

import { isAssetId } from '$/utils/assets';
import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const auctionDataQueryKey = (nftId: animalId): string[] => ['auction-data', nftId];

const useAuctionData = (nftId: string): UseQueryResult<AuctionData> =>
    useQuery({
        queryKey: auctionDataQueryKey(nftId),
        queryFn: async () =>
            helperService.http.get<AuctionData>(urlString(`${API_URL}/v1/auctions/${nftId}?status=open`)),
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
        select: (data) => data.data,
    });

export default useAuctionData;
