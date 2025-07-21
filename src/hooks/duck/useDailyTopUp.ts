import { useQuery } from '@tanstack/react-query';

import farmingService from '$/services/api/farming';

const topUpkey = (): string[] => ['top-ups'];

export const useDailyTopUp = () =>
    useQuery({
        queryKey: topUpkey(),
        queryFn: async () => farmingService.fetchDailyTopUp(),
        staleTime: Infinity,
    });
