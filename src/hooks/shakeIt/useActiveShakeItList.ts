import { useQuery } from '@tanstack/react-query';

import shakeItService from '$/services/api/shakeIt';

import useAuth from '../useAuth';

const TEN_MINUTES = 10 * 60 * 1000;

const activeShakeItListQueryKey = (userAddress: addressId): string[] => ['user', userAddress, 'active-shakeIt-list'];

const useActiveShakeItList = () => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: activeShakeItListQueryKey(userAddress),
        queryFn: async () => shakeItService.getShakes(userAddress),
        staleTime: TEN_MINUTES,
    });
};

export default useActiveShakeItList;
