import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { ONE_HOUR } from '$shared/constants';
import { BidV2 } from '$shared/types/auctions';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

export const useUserBidsQueryKey = (addressId: string) => ['user-bids', addressId];

const useUserBids = (addressId: string): UseQueryResult<BidV2[], Error> =>
    useQuery<BidV2[], Error>({
        queryKey: useUserBidsQueryKey(addressId),
        queryFn: async () => {
            const response = await helperService.http.get(`${API_URL}/v2/addresses/${addressId}/bids`);
            return response.data.data;
        },
        staleTime: ONE_HOUR,
    });

export default useUserBids;
