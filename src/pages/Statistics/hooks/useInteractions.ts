import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';
import { urlString } from '$shared/utils';

import helperService from '$/services/api/helper';
import { API_URL } from '$/constants';
import { DuckInteractionsByDate } from '$shared/types/statistics';

const interactionQueryKey = ['interactions-key'];

const useInteractions = (): UseQueryResult<DuckInteractionsByDate> =>
    useQuery({
        queryKey: interactionQueryKey,
        queryFn: async () => helperService.http.get(urlString(`${API_URL}/v1/statistics/ducks/interactions`)),
        staleTime: 5 * ONE_MINUTE,
        select: (response) => response.data,
    });

export default useInteractions;
