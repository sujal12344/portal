import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { StatisticsTimeSeriesResult } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const marketplaceAuctionsQueryKey = ['marketplace-auctions'];

const useTimeSeriesAuctions = (): UseQueryResult<StatisticsTimeSeriesResult> =>
    useQuery(marketplaceAuctionsQueryKey, () => statisticsService.fetchTimeSeries(), {
        staleTime: ONE_MINUTE,
    });

export default useTimeSeriesAuctions;
