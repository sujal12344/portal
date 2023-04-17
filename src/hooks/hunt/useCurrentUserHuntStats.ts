import { useQuery, UseQueryResult } from 'react-query';

import type { HuntUserStats } from '$shared/types';

import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';

export const currentUserHuntStats = (): string[] => ['hunt-stats', 'current-user'];

const useCurrentUserHuntStats = (): UseQueryResult<HuntUserStats> => {
    const { userAddress } = useAuth();

    return useQuery(currentUserHuntStats(), () => duckHuntService.fetchUserStats(userAddress));
};

export default useCurrentUserHuntStats;
