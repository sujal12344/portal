import { useQuery, UseQueryResult } from 'react-query';

import type { HuntUserStats } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';

export const currentUserHuntStats = (): string[] => ['hunt-stats', 'current-user'];

const useCurrentUserHuntStats = (): UseQueryResult<HuntUserStats> => {
    const { userAddress } = useAuth();

    return useQuery(currentUserHuntStats(), async () => duckHuntService.fetchUserStats(userAddress));
};

export default useCurrentUserHuntStats;
