import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useClaim = (): {
    claim: () => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation();

    const claim = useEffectiveCallback(async () => {
        try {
            await transactionService.invokeAuthService(authService.AMMClaim, authType);

            showSuccessMessage(t, 'Claim successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { claim };
};

export default useClaim;
