import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { ONE_HOUR } from '$shared/constants';
import { BidV2 } from '$shared/types/auctions';
import { useQuery, UseQueryResult } from 'react-query';

export const useUserBidsQueryKey = (addressId: string) => ['user-bids', addressId];

const useUserBids = (addressId: string): UseQueryResult<BidV2[]> =>
    useQuery(
        useUserBidsQueryKey(addressId),
        async () => await helperService.http.get(`${API_URL}/v2/addresses/${addressId}/bids`),
        {
            staleTime: ONE_HOUR,
            select: (data) => data.data.data,
        },
    );

export default useUserBids;
