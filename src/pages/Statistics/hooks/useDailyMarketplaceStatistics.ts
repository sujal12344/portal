import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { MarketplaceDailyStatistics } from '$shared/types/cache-api';
import { useQuery, UseQueryResult } from 'react-query';

const useDailyMarketplaceStatistics = (): UseQueryResult<MarketplaceDailyStatistics[]> =>
    useQuery(
        ['daily-marketplace-statistics'],
        async () => await helperService.http.get(`${API_URL}/v1/statistics/marketplace/daily`),
        {
            select: (response) => response.data,
        },
    );

export default useDailyMarketplaceStatistics;
