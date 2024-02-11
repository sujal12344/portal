import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { StatisticsTotalValuesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const totalValuesLastMonthQueryKey = (): string[] => ['statistics', 'total-values', 'last-month', 'duck'];

const useTotalValuesLastMonth = (): UseQueryResult<StatisticsTotalValuesResult> =>
    useQuery(totalValuesLastMonthQueryKey(), () => statisticsService.fetchTotalValuesLastMonth(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useTotalValuesLastMonth;
