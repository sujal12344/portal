import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';

const countOwnersKey = ['count-owners-key'];

const useOwnerData = (): UseQueryResult<{ ownersAmount: number }> =>
    useQuery<{ ownersAmount: number }, Error>({
        queryKey: countOwnersKey,
        queryFn: async () => (await helperService.http.get(urlString(`${API_URL}/v1/statistics/owners`))).data,
        staleTime: ONE_HOUR,
    });

export default useOwnerData;
