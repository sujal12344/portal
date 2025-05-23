import { useQuery, UseQueryResult } from 'react-query';

import { IDappAddress } from '$shared/types/burnedEggs';

import burnedEggsService from '$/services/api/burned-eggs';

const burnedEggsKey = (): string[] => ['burned-eggs'];
const dailyBurnedEggsKey = (): string[] => ['daily-burned-eggs'];

export const useBurnedEggs = (): UseQueryResult<IDappAddress[]> =>
    useQuery(burnedEggsKey(), async () => burnedEggsService.fetchBurnedEggs(), { staleTime: Infinity });

export const useDailyBurnedEggs = (): UseQueryResult<IDappAddress[]> =>
    useQuery(dailyBurnedEggsKey(), async () => burnedEggsService.fetchDailyBurnedEggs(), { staleTime: Infinity });
