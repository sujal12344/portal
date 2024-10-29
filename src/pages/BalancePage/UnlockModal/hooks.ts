import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { useSetRecoilState } from 'recoil';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { ASYNC_STATE } from '$/constants';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import { omitZeros } from '$/utils/formatNumber';
import { sweetSuccess } from '$/wrappers/swal';

import { useRefreshCFTokensBalance } from '../hooks';
import { balancesState, isStakeModalOpenAtom } from '../state';

const useUnlockFarmTokens = (
    collectiveFarmBalance: CollectiveFarmBalance,
    unlockAmount: number,
): (() => Promise<void>) => {
    const { contract, stakingContract, title } = collectiveFarmBalance;

    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const setPageState = useSetRecoilState(balancesState);
    const setModalVisibility = useSetRecoilState(isStakeModalOpenAtom(contract));
    const refreshTokensBalance = useRefreshCFTokensBalance();

    return useCallback(async () => {
        try {
            setPageState(ASYNC_STATE.LOADING);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.unlockFarmTokens,
                authType,
                stakingContract,
                Math.round(unlockAmount * 1e8),
            );
            await waitForTransaction();
            sweetSuccess({
                title: t('balance.unlock_success_modal.title'),
                text: t('balance.unlock_success_modal.text', {
                    amount: omitZeros(unlockAmount),
                    farmTitle: title,
                }),
            });
            await refreshTokensBalance();
            setPageState(ASYNC_STATE.SUCCESS);
            setModalVisibility(false);
        } catch (e) {
            const error = e as Error;
            setPageState(ASYNC_STATE.FAILURE);
            showErrorMessage(t, error.message ?? '', e);
        }
    }, [t, title, unlockAmount, authType, stakingContract, refreshTokensBalance, setModalVisibility, setPageState]);
};

export default useUnlockFarmTokens;
