import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';

import pricesBalanceService from '$/services/api/prices-and-balance';

export const useWavesPrice = (): UseQueryResult<number> =>
    useQuery<number, Error>({
        queryKey: ['waves-price'],
        queryFn: async () => pricesBalanceService.getWavesPrice(),
        placeholderData: 0,
        staleTime: Infinity,
        refetchInterval: ONE_HOUR,
    });

export const useEggPrice = (): UseQueryResult<number> =>
    useQuery<number, Error>({
        queryKey: ['egg-price'],
        queryFn: async () => pricesBalanceService.getEggPrice(),
        placeholderData: 0,
        staleTime: Infinity,
        refetchInterval: ONE_HOUR,
    });
