import dayjs from 'dayjs';

import { urlString } from '$shared/utils';
import { NftStatistic } from '$shared/types/cache-api';
import CommonStatisticsService from '$shared/services/statistics';

import { API_URL } from '$/constants/urls';

import helperService from '../helper';

class FrontendStatisticsService extends CommonStatisticsService {
    helperService = helperService;

    fetchNftStatistics = async (): Promise<NftStatistic[]> => {
        const { data } = await this.helperService.http.get<NftStatistic[]>(
            urlString(`${API_URL}/v1/statistics/nfts`, {
                from: dayjs().subtract(1, 'year').toDate().getTime(),
                to: new Date().getTime().toString(),
            }),
        );
        return data;
    };
}

export default FrontendStatisticsService;
