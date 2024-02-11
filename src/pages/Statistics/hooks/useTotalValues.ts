import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { StatisticsTotalValuesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const totalValuesQueryKey = (): string[] => ['statistics', 'total-values', 'duck'];

const useTotalValues = (): UseQueryResult<StatisticsTotalValuesResult> =>
    useQuery(totalValuesQueryKey(), () => statisticsService.fetchTotalValues(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useTotalValues;
