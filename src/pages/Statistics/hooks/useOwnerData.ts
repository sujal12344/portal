import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const countOwnersKey = ['count-owners-key'];

const useOwnerData = (): UseQueryResult<{ ownersAmount: number }> =>
    useQuery(countOwnersKey, async () => helperService.http.get(urlString(`${API_URL}/v1/statistics/owners`)), {
        staleTime: ONE_HOUR,
        select: (response) => response.data,
    });

export default useOwnerData;
