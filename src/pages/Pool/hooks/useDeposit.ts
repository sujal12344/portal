import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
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
} from '$/hooks/balances';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { AMMStatsQueryKey } from './useAMMStats';
import { sleep } from '$shared/utils';

const useDeposit = (): {
    deposit: (payments: Array<{ assetId: string; amount: number }>, amm: string) => void;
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

    const deposit = useEffectiveCallback(async (payments: Array<{ assetId: string; amount: number }>, amm: string) => {
        try {
            await transactionService.invokeAuthService(authService.AMMDeposit, authType, payments, amm);

            showSuccessMessage(t, 'Deposit successfully!');
            await sleep(3000);
            invalidateQueryCache();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { deposit };
};

export default useDeposit;
