import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { StatisticsTimeSeriesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const timeSeriesQueryKey = (): string[] => ['statistics', 'time-series', 'trtl'];

const useChartsTRTL = (): UseQueryResult<StatisticsTimeSeriesResult> =>
    useQuery(timeSeriesQueryKey(), () => statisticsService.fetchTimeSeriesTRTL(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useChartsTRTL;
