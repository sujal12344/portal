import { useTranslation } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

const useTrade = (): {
    trade: (assetOut: string, minimum: number, amount: number, assetIn: string) => void;
} => {
    const { authType } = useAuth();
    const { t } = useTranslation();

    const trade = useEffectiveCallback(async (assetOut: string, minimum: number, amount: number, assetIn: string) => {
        try {
            await transactionService.invokeAuthService(
                authService.swapAsset,
                authType,
                assetOut,
                minimum,
                amount,
                assetIn,
            );

            showSuccessMessage(t, 'Trade successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { trade };
};

export default useTrade;
