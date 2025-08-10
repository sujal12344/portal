import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { ONE_MINUTE } from '$shared/constants';
import { TokenBalance } from '$shared/services/prices-and-balance';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

const useUserTokensBalanceQueryKey = (address: string) => ['tokens-balance', address];

const useUserTokensBalance = (address: string): UseQueryResult<TokenBalance[]> =>
    useQuery({
        queryKey: useUserTokensBalanceQueryKey(address),
        queryFn: async () => await pricesAndBalanceService.getUserTokensBalance(address),
        staleTime: ONE_MINUTE,
    });

export default useUserTokensBalance;
