import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { MarketplaceStatisticsResult } from '$shared/types/cache-api';
import { useQuery, UseQueryResult } from 'react-query';

const useMarketplaceStatistics = (): UseQueryResult<MarketplaceStatisticsResult> =>
    useQuery(
        ['marketplace-statistics'],
        async () => await helperService.http.get(`${API_URL}/v1/statistics/marketplace`),
        {
            select: (response) => response.data,
        },
    );

export default useMarketplaceStatistics;
