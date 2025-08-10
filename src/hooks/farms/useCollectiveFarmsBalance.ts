import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import pricesBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

export const collectiveFarmsBalanceQueryKey = (userAddress: addressId): string[] => [
    'user',
    userAddress,
    'collective-farm-balance',
];

const useCollectiveFarmsBalance = () => {
    const authAddress = useSelector(authAddressSelector);

    return useQuery({
        queryKey: collectiveFarmsBalanceQueryKey(authAddress),
        queryFn: async () => pricesBalanceService.getUserCollectiveFarmsBalance(authAddress),
        staleTime: Infinity,
    });
};

export default useCollectiveFarmsBalance;
