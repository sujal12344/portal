import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

import {
    userDUXPLORERBalanceQueryKey,
    userEGGBalanceQueryKey,
    userEGGPOINTBalanceQueryKey,
    userFOMOBalanceQueryKey,
    userKOLKHOZBalanceQueryKey,
    userLATAMBalanceQueryKey,
    userSPICEBalanceQueryKey,
    userSTREETBalanceQueryKey,
    userTURTLEBalanceQueryKey,
    userWavesBalanceQueryKey,
} from '$/hooks/balances/useBalance';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { AMMStatsQueryKey } from './useAMMStats';

const useTrade = (): {
    trade: (assetOut: string, minimum: number, amount: number, assetIn: string, amm: string) => void;
} => {
    const { authType, userAddress } = useAuth();
    const { t } = useTranslation('PoolPage');
    const invalidateQueryCache = useInvalidateQueryCache(
        AMMStatsQueryKey(),
        userWavesBalanceQueryKey(userAddress),
        userSPICEBalanceQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
        userSTREETBalanceQueryKey(userAddress),
        userFOMOBalanceQueryKey(userAddress),
        userKOLKHOZBalanceQueryKey(userAddress),
        userTURTLEBalanceQueryKey(userAddress),
        userLATAMBalanceQueryKey(userAddress),
        userEGGPOINTBalanceQueryKey(userAddress),
        userDUXPLORERBalanceQueryKey(userAddress),
    );

    const trade = useEffectiveCallback(
        async (assetOut: string, minimum: number, amount: number, assetIn: string, amm: string) => {
            try {
                await transactionService.invokeAuthService(
                    authService.swapAsset,
                    authType,
                    assetOut,
                    minimum,
                    amount,
                    assetIn,
                    amm,
                );

                showSuccessMessage(t, 'Trade successfully!');
                await sleep(2000);
                invalidateQueryCache();
            } catch (e) {
                transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
            }
        },
    );

    return { trade };
};

export default useTrade;
