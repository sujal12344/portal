import { API_URL } from '$/constants';
import { MarketplaceDailyStatistics } from '$shared/types/cache-api';
import { urlString } from '$shared/utils';
import axios from 'axios';
import { useQuery, UseQueryResult } from 'react-query';

const useDailyMarketplaceStatistics = (): UseQueryResult<MarketplaceDailyStatistics[]> =>
    useQuery(
        ['daily-marketplace-statistics'],
        async () => await axios.get(urlString(`${API_URL}/v1/statistics/marketplace/daily`)),
        {
            select: (response) => response.data,
        },
    );

export default useDailyMarketplaceStatistics;
