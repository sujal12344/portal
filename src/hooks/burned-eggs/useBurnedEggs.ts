import { useQuery } from '@tanstack/react-query';

import burnedEggsService from '$/services/api/burned-eggs';

const burnedEggsKey = (): string[] => ['burned-eggs'];
const dailyBurnedEggsKey = (): string[] => ['daily-burned-eggs'];

export const useBurnedEggs = () =>
    useQuery({
        queryKey: burnedEggsKey(),
        queryFn: async () => burnedEggsService.fetchBurnedEggs(),
        staleTime: Infinity,
    });

export const useDailyBurnedEggs = () =>
    useQuery({
        queryKey: dailyBurnedEggsKey(),
        queryFn: async () => burnedEggsService.fetchDailyBurnedEggs(),
        staleTime: Infinity,
    });
