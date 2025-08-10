import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { NftStatistic } from '$shared/types/cache-api';

import statisticsService from '$/services/api/statistics';

const nftStatisticsQueryKey = (): string[] => ['statistics', 'nfts'];

const useNftStatistics = (): UseQueryResult<NftStatistic[]> =>
    useQuery<NftStatistic[], Error>({
        queryKey: nftStatisticsQueryKey(),
        queryFn: async () => statisticsService.fetchNftStatistics(),
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });

export default useNftStatistics;
