import { useQuery, UseQueryResult } from 'react-query';

import { IDappAddress } from '$shared/types/ducks';

import farmingService from '$/services/api/farming';

const topUpkey = (): string[] => ['top-ups'];

export const useDailyTopUp = (): UseQueryResult<IDappAddress[]> =>
    useQuery(topUpkey(), async () => farmingService.fetchDailyTopUp(), { staleTime: Infinity });
