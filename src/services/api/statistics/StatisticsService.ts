import dayjs from 'dayjs';

import { urlString } from '$shared/utils';
import { StatisticsTimeSeriesResult, StatisticsTotalValuesResult } from '$shared/types/cache-api';
import CommonStatisticsService from '$shared/services/statistics';

import { API_URL } from '$/constants/urls';

import helperService from '../helper';

class FrontendStatisticsService extends CommonStatisticsService {
    helperService = helperService;

    fetchTimeSeries = async (): Promise<StatisticsTimeSeriesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTimeSeriesResult>(
            urlString(`${API_URL}/v1/statistics/time-series`, {
                from: dayjs().subtract(1, 'year').toDate().getTime(),
                to: new Date().getTime().toString(),
            }),
        );

        return data;
    };

    fetchTotalValues = async (): Promise<StatisticsTotalValuesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTotalValuesResult>(
            urlString(`${API_URL}/v1/statistics/total-values`),
        );

        return data;
    };

    fetchTotalValuesLastMonth = async (): Promise<StatisticsTotalValuesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTotalValuesResult>(
            urlString(`${API_URL}/v1/statistics/total-values`, {
                from: dayjs().startOf('M').toDate().getTime(),
                to: dayjs().endOf('M').toDate().getTime(),
            }),
        );

        return data;
    };

    fetchTimeSeriesTRTL = async (): Promise<StatisticsTimeSeriesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTimeSeriesResult>(
            urlString(`${API_URL}/v1/statistics/trtl/time-series`, {
                from: dayjs().subtract(1, 'year').toDate().getTime(),
                to: new Date().getTime().toString(),
            }),
        );

        return data;
    };

    fetchTotalValuesTRTL = async (): Promise<StatisticsTotalValuesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTotalValuesResult>(
            urlString(`${API_URL}/v1/statistics/trtl/total-values`),
        );

        return data;
    };

    fetchTotalValuesLastMonthTRTL = async (): Promise<StatisticsTotalValuesResult> => {
        const { data } = await this.helperService.http.get<StatisticsTotalValuesResult>(
            urlString(`${API_URL}/v1/statistics/trtl/total-values`, {
                from: dayjs().startOf('M').toDate().getTime(),
                to: dayjs().endOf('M').toDate().getTime(),
            }),
        );

        return data;
    };
}

export default FrontendStatisticsService;
