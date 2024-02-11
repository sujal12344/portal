import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { StatisticsTotalValuesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const totalValuesLastMonthTrtlQueryKey = (): string[] => ['statistics', 'total-values', 'last-month', 'trtl'];

const useTotalValuesLastMonthTRTL = (): UseQueryResult<StatisticsTotalValuesResult> =>
    useQuery(totalValuesLastMonthTrtlQueryKey(), () => statisticsService.fetchTotalValuesLastMonthTRTL(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useTotalValuesLastMonthTRTL;
