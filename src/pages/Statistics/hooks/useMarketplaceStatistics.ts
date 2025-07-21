import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { MarketplaceStatisticsResult } from '$shared/types/cache-api';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

const useMarketplaceStatistics = (): UseQueryResult<MarketplaceStatisticsResult> =>
    useQuery({
        queryKey: ['marketplace-statistics'],
        queryFn: async () => await helperService.http.get(`${API_URL}/v1/statistics/marketplace`),
        select: (response) => response.data,
    });

export default useMarketplaceStatistics;
