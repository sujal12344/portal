import { useMutation, UseMutationResult } from 'react-query';
import { useTranslation } from 'react-i18next';

import type { HuntBooster } from '$/types';
import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import useCurrentGeolocation from '../useCurrentGeolocation';
import useInvalidateQueryCache from '../useInvalidateQueryCache';
import { huntBoostersQueryKey } from './useHuntBoosters';

export type TActivateBoosterArg = { boosterType: HuntBooster['name'] };

export const useActivateBooster = (): UseMutationResult<void, unknown, TActivateBoosterArg> => {
    const { requireSignature, publicKey, userAddress } = useAuth();
    const {
        coords: { latitude, longitude },
    } = useCurrentGeolocation();
    const invalidateQueryCache = useInvalidateQueryCache();
    const { t } = useTranslation();

    return useMutation(
        async ({ boosterType }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.activateBooster({
                authSignature: { publicKey, signature, timestamp },
                location: { lat: latitude, lng: longitude },
                boosterType,
                userAddress,
            });
        },
        {
            onError: (e: any) => {
                showErrorMessage(null, e?.message, e);
            },
            onSuccess: () => {
                invalidateQueryCache(huntBoostersQueryKey(userAddress));
                showSuccessMessage(t, 'Booster Activated!');
            },
        },
    );
};

export default useActivateBooster;
