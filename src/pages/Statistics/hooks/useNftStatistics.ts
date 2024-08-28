import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { NftStatistic } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

export const nftStatisticsQueryKey = (): string[] => ['statistics', 'nfts'];

const useNftStatistics = (): UseQueryResult<NftStatistic[]> =>
    useQuery(nftStatisticsQueryKey(), () => statisticsService.fetchNftStatistics(), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useNftStatistics;
