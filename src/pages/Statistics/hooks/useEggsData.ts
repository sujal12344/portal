import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { EggsData } from '$shared/types/statistics';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const assetQuantityKey = ['asset-quantity-key'];

const useEggsData = (): UseQueryResult<EggsData> =>
    useQuery({
        queryKey: assetQuantityKey,
        queryFn: async () => helperService.http.get(`${API_URL}/v1/statistics/eggs`),
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useEggsData;
