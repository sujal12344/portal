import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import pricesBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

export const collectiveFarmsBalanceQueryKey = (userAddress: addressId): string[] => [
    'user',
    userAddress,
    'collective-farm-balance',
];

const useCollectiveFarmsBalance = (): UseQueryResult<CollectiveFarmBalance[]> => {
    const authAddress = useSelector(authAddressSelector);
    return useQuery(
        collectiveFarmsBalanceQueryKey(authAddress),
        async () => pricesBalanceService.getUserCollectiveFarmsBalance(authAddress),
        { staleTime: Infinity },
    );
};

export default useCollectiveFarmsBalance;
