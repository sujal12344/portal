import { useQuery } from '@tanstack/react-query';

import farmingService from '$/services/api/farming';

export const farmStatsKey = (): string[] => ['farm-stats-key'];

const useFarmStats = () =>
    useQuery({
        queryKey: farmStatsKey(),
        queryFn: async () => farmingService.fetchFarmStats(),
        staleTime: Infinity,
    });

export default useFarmStats;
