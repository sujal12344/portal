import { useQuery, UseQueryResult } from 'react-query';

import { FarmStats } from '$shared/types/cache-api';

import farmingService from '$/services/api/farming';

export const farmStatsKey = (): string[] => ['farm-stats-key'];

const useFarmStats = (): UseQueryResult<FarmStats[]> =>
    useQuery(farmStatsKey(), async () => farmingService.fetchFarmStats(), { staleTime: Infinity });

export default useFarmStats;
