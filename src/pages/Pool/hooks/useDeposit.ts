import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useDeposit = (): {
    deposit: (payments: Array<{ assetId: string; amount: number }>, amm: string) => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation();

    const deposit = useEffectiveCallback(async (payments: Array<{ assetId: string; amount: number }>, amm: string) => {
        try {
            await transactionService.invokeAuthService(authService.AMMDeposit, authType, payments, amm);

            showSuccessMessage(t, 'Deposit successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { deposit };
};

export default useDeposit;
