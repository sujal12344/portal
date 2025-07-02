import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import {
    userWavesBalanceQueryKey,
    userSPICEBalanceQueryKey,
    userEGGBalanceQueryKey,
    userSTREETBalanceQueryKey,
    userFOMOBalanceQueryKey,
    userKOLKHOZBalanceQueryKey,
    userTURTLEBalanceQueryKey,
    userLATAMBalanceQueryKey,
    userEGGPOINTBalanceQueryKey,
    userDUXPLORERBalanceQueryKey,
} from '$/hooks/balances';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { sleep } from '$shared/utils';
import { AMMStatsQueryKey } from './useAMMStats';

const useWithdraw = (): {
    withdraw: (amount: number, amm: string) => void;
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
    const withdraw = useEffectiveCallback(async (amount: number, amm: string) => {
        try {
            await transactionService.invokeAuthService(authService.AMMWithdraw, authType, amount, amm);

            showSuccessMessage(t, 'Withdraw successfully!');
            await sleep(3000);
            invalidateQueryCache();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { withdraw };
};

export default useWithdraw;
