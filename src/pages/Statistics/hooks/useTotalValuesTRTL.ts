import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { StatisticsTotalValuesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const totalValuesTrtlQueryKey = (): string[] => ['statistics', 'total-values', 'trtl'];

const useTotalValuesTRTL = (): UseQueryResult<StatisticsTotalValuesResult> =>
    useQuery(totalValuesTrtlQueryKey(), () => statisticsService.fetchTotalValuesTRTL(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useTotalValuesTRTL;
