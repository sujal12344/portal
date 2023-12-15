import { useTranslation } from 'react-i18next';

import transactionService from '$/services/api/transaction';
import type { HuntBooster } from '$/types';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';

import useInvalidateQueryCache from '../useInvalidateQueryCache';
import { huntBoostersQueryKey } from './useHuntBoosters';
import useEffectiveCallback from '../useEffectiveCallback';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

export type TActivateBoosterArg = { boosterType: HuntBooster['name'] };

export const useActivateBooster = (): { activateBooster: (boosterId: string) => Promise<void> } => {
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache();
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const activateBooster = useEffectiveCallback(async (boosterId: string) => {
        try {
            if (!boosterId) {
                return;
            }

            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.useBooster,
                authType,
                boosterId,
                extraFee,
            );
            await waitForTransaction();

            invalidateQueryCache(huntBoostersQueryKey(userAddress));
            showSuccessMessage(t, 'Booster Activated!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return {
        activateBooster,
    };
};

export default useActivateBooster;
