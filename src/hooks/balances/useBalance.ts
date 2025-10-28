import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import type { Assets } from '$shared/constants';
import { ONE_MINUTE } from '$shared/constants';
import { int } from '$shared/utils';

import pricesBalanceService from '$/services/api/prices-and-balance';
import { authAddressSelector } from '$/store/selectors';

const createUserBalanceQueryKey =
    (currency: keyof Assets) =>
    (authAddress: addressId): unknown[] => ['user-balance', currency, authAddress];

export const userWavesBalanceQueryKey = createUserBalanceQueryKey('WAVES');
export const userEGGBalanceQueryKey = createUserBalanceQueryKey('EGG');
export const userSPICEBalanceQueryKey = createUserBalanceQueryKey('SPICE');
export const userPETEBalanceQueryKey = createUserBalanceQueryKey('PETE');
export const userPUZZLEBalanceQueryKey = createUserBalanceQueryKey('PUZZLE');
export const userSTREETBalanceQueryKey = createUserBalanceQueryKey('STREET');
export const userFOMOBalanceQueryKey = createUserBalanceQueryKey('FOMO');
export const userKOLKHOZBalanceQueryKey = createUserBalanceQueryKey('KOLKHOZ');
export const userTURTLEBalanceQueryKey = createUserBalanceQueryKey('TURTLE');
export const userLATAMBalanceQueryKey = createUserBalanceQueryKey('LATAM');
export const userEGGPOINTBalanceQueryKey = createUserBalanceQueryKey('EGGPOINT');
export const userDUXPLORERBalanceQueryKey = createUserBalanceQueryKey('DUXPLORER');

export const wavesPriceQueryKey = (): unknown[] => ['price', 'WAVES'];
export const eggPriceQueryKey = (): unknown[] => ['price', 'EGG'];

const createUserBalance =
    (queryKey: (address: addressId) => unknown[], getter: (address: addressId) => Promise<integer>) =>
    (): UseQueryResult<integer> => {
        const authAddress = useSelector(authAddressSelector);

        return useQuery({
            queryKey: queryKey(authAddress),
            queryFn: async () => {
                const result = await getter(authAddress);
                return int(result);
            },
            staleTime: ONE_MINUTE,
        });
    };

const createTokenDetailBalance =
    (asset: keyof Assets, useBalance: () => UseQueryResult<integer>, usePrice?: () => UseQueryResult<number>) => () => {
        const { data: balance = int(0), isLoading: isLoadingBalance } = useBalance();
        const { data: price = int(0), isLoading: isLoadingPrice } = usePrice?.() ?? { data: int(0), isLoading: true };

        return {
            data: pricesBalanceService.getTokenDetail(asset)(balance, price),
            isLoading: isLoadingBalance || isLoadingPrice,
        };
    };

export const useWavesBalance = createUserBalance(userWavesBalanceQueryKey, pricesBalanceService.getWavesBalance);

export const useEggBalance = createUserBalance(userEGGBalanceQueryKey, pricesBalanceService.getEggsBalance);

export const useSpiceBalance = createUserBalance(userSPICEBalanceQueryKey, pricesBalanceService.getSpicesBalance);

export const usePeteBalance = createUserBalance(userPETEBalanceQueryKey, pricesBalanceService.getPeteBalance);

export const usePuzzleBalance = createUserBalance(userPUZZLEBalanceQueryKey, pricesBalanceService.getPuzzleBalance);

export const useWavesPrice = (): UseQueryResult<number> =>
    useQuery({
        queryKey: wavesPriceQueryKey(),
        queryFn: pricesBalanceService.getWavesPrice,
        staleTime: ONE_MINUTE,
    });

export const useEggPrice = (): UseQueryResult<number> =>
    useQuery({
        queryKey: eggPriceQueryKey(),
        queryFn: pricesBalanceService.getEggPrice,
        staleTime: ONE_MINUTE,
    });

export const useEGGTokenDetailsBalance = createTokenDetailBalance('EGG', useEggBalance, useEggPrice);
