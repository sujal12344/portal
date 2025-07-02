import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useClaim = (): {
    claim: (amm: string) => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation('PoolPage');

    const claim = useEffectiveCallback(async (amm) => {
        try {
            await transactionService.invokeAuthService(authService.AMMClaim, authType, amm);

            showSuccessMessage(t, 'Claim successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { claim };
};

export default useClaim;
