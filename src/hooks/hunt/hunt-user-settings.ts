import { useMutation, UseMutationResult, useQuery, UseQueryResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import type { HuntUserSettings } from '$/types';

const huntUserSettingsQueryKey = (address: string): string[] => ['hunt-user-settings', address];

export const useHuntUserSettings = (): UseQueryResult<Partial<HuntUserSettings>> => {
    const { userAddress, isAuth } = useAuth();

    return useQuery(
        huntUserSettingsQueryKey(userAddress),
        async () => (isAuth ? duckHuntService.fetchUserSettings(userAddress) : duckHuntService.fetchDeviceSettings()),
        {
            staleTime: 1000,
            refetchOnMount: false,
        },
    );
};

export const useChangeHuntUserSetting = (): UseMutationResult<void, unknown, Partial<HuntUserSettings>> => {
    const { userAddress, requireSignature, publicKey, isAuth } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(huntUserSettingsQueryKey(userAddress));

    return useMutation(
        huntUserSettingsQueryKey(userAddress),
        async (settings) => {
            if (isAuth) {
                const { signature, timestamp } = await requireSignature();

                return duckHuntService.updateUserSettings(userAddress, { publicKey, signature, timestamp }, settings);
            }

            return duckHuntService.updateDeviceSettings(settings);
        },
        {
            onSuccess: async () => invalidateQueryCache(),
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};
