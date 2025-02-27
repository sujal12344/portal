import { useQuery, UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';

import pricesBalanceService from '$/services/api/prices-and-balance';

export const useWavesPrice = (): UseQueryResult<number> =>
    useQuery('waves-price', async () => pricesBalanceService.getWavesPrice(), {
        placeholderData: 0,
        staleTime: Infinity,
        refetchInterval: ONE_HOUR,
    });

export const useEggPrice = (): UseQueryResult<number> =>
    useQuery('egg-price', async () => pricesBalanceService.getEggPrice(), {
        placeholderData: 0,
        staleTime: Infinity,
        refetchInterval: ONE_HOUR,
    });
