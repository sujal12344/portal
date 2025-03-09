import { useMutation, UseMutationResult, useQuery, UseQueryResult } from 'react-query';

import type { UserSettings } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import userSettingsService from '$/services/api/user-settings';

const userSettingsQueryKey = (address: string): string[] => ['user-settings', address];

export const useUserSettings = (): UseQueryResult<Partial<UserSettings>> => {
    const { userAddress } = useAuth();

    return useQuery(userSettingsQueryKey(userAddress), async () => userSettingsService.getAll(userAddress), {
        staleTime: Infinity,
    });
};

export const useChangeUserSetting = (): UseMutationResult<Partial<UserSettings>, unknown, Partial<UserSettings>> => {
    const { userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(userSettingsQueryKey(userAddress));

    return useMutation(
        userSettingsQueryKey(userAddress),
        async (settings) => userSettingsService.set(userAddress, settings),
        {
            onSuccess: async () => invalidateQueryCache(),
        },
    );
};
