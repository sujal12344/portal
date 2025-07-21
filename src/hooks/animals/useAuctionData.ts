import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import { urlString } from '$shared/utils';
import { AuctionData } from '$shared/types/auctions';

import { isAssetId } from '$/utils/assets';
import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const auctionDataQueryKey = (nftId: animalId): string[] => ['auction-data', nftId];

const useAuctionData = (nftId: string): UseQueryResult<AuctionData, Error> =>
    useQuery<AuctionData, Error>({
        queryKey: auctionDataQueryKey(nftId),
        queryFn: async () => {
            const response = await helperService.http.get<AuctionData>(
                urlString(`${API_URL}/v1/auctions/${nftId}?status=open`),
            );
            return response.data;
        },
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useAuctionData;
