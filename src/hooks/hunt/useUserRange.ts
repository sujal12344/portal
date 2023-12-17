import { useQuery, UseQueryResult } from 'react-query';

import { RangeInfo } from '$shared/types/hunt';

import duckHuntService from '$/services/api/duck-hunt';

import useAuth from '../useAuth';

export const userRangeQueryKey = (userAddress: string): string[] => ['user-range', userAddress];

const useUserRange = (): UseQueryResult<RangeInfo> => {
    const { userAddress } = useAuth();
    return useQuery(userRangeQueryKey(userAddress), () => duckHuntService.fetchUserRange(userAddress), {
        staleTime: Infinity,
    });
};

export default useUserRange;
