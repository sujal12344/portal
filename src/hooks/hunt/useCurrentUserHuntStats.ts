import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';

export const currentUserHuntStats = (): string[] => ['hunt-stats', 'current-user'];

const useCurrentUserHuntStats = () => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: currentUserHuntStats(),
        queryFn: async () => duckHuntService.fetchUserStats(userAddress),
    });
};

export default useCurrentUserHuntStats;
