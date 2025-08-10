import { useMutation, useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import type { HuntUserSettings } from '$/types';

const huntUserSettingsQueryKey = (address: string): string[] => ['hunt-user-settings', address];

export const useHuntUserSettings = () => {
    const { userAddress, isAuth } = useAuth();

    return useQuery({
        queryKey: huntUserSettingsQueryKey(userAddress),
        queryFn: async () =>
            isAuth ? duckHuntService.fetchUserSettings(userAddress) : duckHuntService.fetchDeviceSettings(),
        staleTime: 1000,
        refetchOnMount: false,
    });
};

export const useChangeHuntUserSetting = () => {
    const { userAddress, requireSignature, publicKey, isAuth } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(huntUserSettingsQueryKey(userAddress));

    return useMutation({
        mutationKey: huntUserSettingsQueryKey(userAddress),
        mutationFn: async (settings: Partial<HuntUserSettings>) => {
            if (isAuth) {
                const { signature, timestamp } = await requireSignature();

                return duckHuntService.updateUserSettings(userAddress, { publicKey, signature, timestamp }, settings);
            }

            return duckHuntService.updateDeviceSettings(settings);
        },
        onSuccess: async () => invalidateQueryCache(),
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};
