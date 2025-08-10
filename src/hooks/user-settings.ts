import { useMutation, useQuery } from '@tanstack/react-query';

import type { UserSettings } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import userSettingsService from '$/services/api/user-settings';

const userSettingsQueryKey = (address: string): string[] => ['user-settings', address];

export const useUserSettings = () => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: userSettingsQueryKey(userAddress),
        queryFn: async () => userSettingsService.getAll(userAddress),
        staleTime: Infinity,
    });
};

export const useChangeUserSetting = () => {
    const { userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(userSettingsQueryKey(userAddress));

    return useMutation({
        mutationKey: userSettingsQueryKey(userAddress),
        mutationFn: async (settings: Partial<UserSettings>) => userSettingsService.set(userAddress, settings),
        onSuccess: async () => invalidateQueryCache(),
    });
};
