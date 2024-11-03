import { useQuery, UseQueryResult } from 'react-query';

import type { AuctionDetails } from '$shared/types';
import { ONE_SECOND } from '$shared/constants';
import { urlString } from '$shared/utils';

import { isAssetId } from '$/utils/assets';
import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const auctionDataQueryKey = (nftId: animalId): string[] => ['auction-data', nftId];

const useAuctionData = (nftId: string): UseQueryResult<AuctionDetails> =>
    useQuery(
        auctionDataQueryKey(nftId),
        () => helperService.http.get<AuctionDetails>(urlString(`${API_URL}/v1/auctions/${nftId}?status=open`)),
        {
            enabled: isAssetId(nftId),
            staleTime: 20 * ONE_SECOND,
            select: (data) => data.data,
        },
    );

export default useAuctionData;
