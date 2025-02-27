import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { RangeInfo } from '$shared/types/hunt';

import duckHuntService from '$/services/api/duck-hunt';

import useAuth from '../useAuth';

export const userRangeQueryKey = (userAddress: string): string[] => ['user-range', userAddress];

const useUserRange = (): UseQueryResult<RangeInfo> => {
    const { userAddress } = useAuth();
    return useQuery(userRangeQueryKey(userAddress), async () => duckHuntService.fetchUserRange(userAddress), {
        staleTime: 5 * ONE_MINUTE,
    });
};

export default useUserRange;
