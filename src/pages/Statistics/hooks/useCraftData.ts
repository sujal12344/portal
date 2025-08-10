import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { CraftData } from '$shared/types';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const mergedItemsKey = ['merged-items-key'];

const useCraftData = (): UseQueryResult<CraftData> =>
    useQuery({
        queryKey: mergedItemsKey,
        queryFn: async () => helperService.http.get(urlString(`${API_URL}/v1/statistics/craft`)),
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useCraftData;
