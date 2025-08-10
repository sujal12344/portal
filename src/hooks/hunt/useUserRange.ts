import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import duckHuntService from '$/services/api/duck-hunt';

import useAuth from '../useAuth';

export const userRangeQueryKey = (userAddress: string): string[] => ['user-range', userAddress];

const useUserRange = () => {
    const { userAddress } = useAuth();
    return useQuery({
        queryKey: userRangeQueryKey(userAddress),
        queryFn: async () => duckHuntService.fetchUserRange(userAddress),
        staleTime: 5 * ONE_MINUTE,
    });
};

export default useUserRange;
