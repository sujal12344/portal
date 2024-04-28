import { useSetRecoilState } from 'recoil';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { ASYNC_STATE } from '$/constants';
import { authTypeSelector } from '$/store/selectors';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { omitZeros } from '$/utils/formatNumber';
import { sweetSuccess } from '$/wrappers/swal';

import { useRefreshCFTokensBalance } from '../hooks';
import { balancesState, isPeteStakeModalOpenAtom } from '../state';

const usePeteStakeTokens = (stakeAmount: number): (() => Promise<void>) => {
    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const setPageState = useSetRecoilState(balancesState);
    const setModalVisibility = useSetRecoilState(isPeteStakeModalOpenAtom('TEST'));
    const refreshTokensBalance = useRefreshCFTokensBalance();

    return useCallback(async () => {
        try {
            setPageState(ASYNC_STATE.LOADING);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakePete,
                authType,
                stakeAmount,
            );
            await waitForTransaction();
            sweetSuccess({
                title: t('balance.stake_success_modal.title'),
                text: t('balance.stake_success_modal.text', {
                    amount: omitZeros(stakeAmount),
                    farmTitle: 'PETE',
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
    }, [setPageState, authType, t, stakeAmount, refreshTokensBalance, setModalVisibility]);
};

export default usePeteStakeTokens;
