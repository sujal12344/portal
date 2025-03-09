import { useQuery, UseQueryResult } from 'react-query';

import BiMap from '$shared/structures/BiMap';

import shakeItService from '$/services/api/shakeIt';

import useAuth from '../useAuth';

const TEN_MINUTES = 10 * 60 * 1000;

const activeShakeItListQueryKey = (userAddress: addressId): string[] => ['user', userAddress, 'active-shakeIt-list'];

const useActiveShakeItList = (): UseQueryResult<BiMap<txId, string>> => {
    const { userAddress } = useAuth();

    return useQuery(activeShakeItListQueryKey(userAddress), async () => shakeItService.getShakes(userAddress), {
        staleTime: TEN_MINUTES,
    });
};

export default useActiveShakeItList;
