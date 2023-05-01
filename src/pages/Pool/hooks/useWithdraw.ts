import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useWithdraw = (): {
    withdraw: (amount: number) => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation();

    const withdraw = useEffectiveCallback(async (amount: number) => {
        try {
            await transactionService.invokeAuthService(authService.AMMWithdraw, authType, amount);

            showSuccessMessage(t, 'Withdraw successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { withdraw };
};

export default useWithdraw;
