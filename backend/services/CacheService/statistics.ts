import type { CacheApi } from '$shared/types';

import { get } from './common';

export const fetchStatisticsTotalValues = async (
    filters: CacheApi.StatisticsTimeSeriesFilter = {
        from: new Date(0).getTime().toString(),
        to: new Date().getTime().toString(),
    },
): Promise<CacheApi.TotalValues> => get<CacheApi.TotalValues>(`/v1/statistics/total-values`, { ...filters });

export const fetchStatisticsTimeSeries = async (
    filters: CacheApi.StatisticsTimeSeriesFilter = {
        from: new Date(0).getTime().toString(),
        to: new Date().getTime().toString(),
    },
): Promise<CacheApi.TotalValues> => get<CacheApi.TotalValues>(`/v1/statistics/time-series`, { ...filters });
