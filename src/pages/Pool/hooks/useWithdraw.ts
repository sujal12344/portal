import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useWithdraw = (): {
    withdraw: (amount: number, amm: string) => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation();

    const withdraw = useEffectiveCallback(async (amount: number, amm: string) => {
        try {
            await transactionService.invokeAuthService(authService.AMMWithdraw, authType, amount, amm);

            showSuccessMessage(t, 'Withdraw successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { withdraw };
};

export default useWithdraw;
