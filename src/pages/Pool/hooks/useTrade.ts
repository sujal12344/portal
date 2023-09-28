import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import {
    userWavesBalanceQueryKey,
    userSPICEBalanceQueryKey,
    userEGGBalanceQueryKey,
} from '$/hooks/balances/useBalance';

import { AMMStatsQueryKey } from './useAMMStats';

const useTrade = (): {
    trade: (assetOut: string, minimum: number, amount: number, assetIn: string) => void;
} => {
    const { authType, userAddress } = useAuth();
    const { t } = useTranslation();
    const invalidateQueryCache = useInvalidateQueryCache(
        AMMStatsQueryKey(),
        userWavesBalanceQueryKey(userAddress),
        userSPICEBalanceQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
    );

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
            await sleep(2000);
            invalidateQueryCache();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { trade };
};

export default useTrade;
