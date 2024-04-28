import { useSetRecoilState } from 'recoil';
import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { ASYNC_STATE } from '$/constants';
import { authTypeSelector } from '$/store/selectors';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { omitZeros } from '$/utils/formatNumber';
import { sweetSuccess } from '$/wrappers/swal';

import { useRefreshCFTokensBalance } from '../hooks';
import { balancesState, isStakeModalOpenAtom } from '../state';

const useStakeFarmTokens = (
    collectiveFarmBalance: CollectiveFarmBalance,
    stakeAmount: number,
): (() => Promise<void>) => {
    const { contract, stakingContract, shareAssetId, title } = collectiveFarmBalance;

    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);
    const setPageState = useSetRecoilState(balancesState);
    const setModalVisibility = useSetRecoilState(isStakeModalOpenAtom(contract));
    const refreshTokensBalance = useRefreshCFTokensBalance();

    return useCallback(async () => {
        try {
            setPageState(ASYNC_STATE.LOADING);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeFarmTokens,
                authType,
                stakingContract,
                shareAssetId,
                Math.round(stakeAmount * 1e8),
            );
            await waitForTransaction();
            sweetSuccess({
                title: t('balance.stake_success_modal.title'),
                text: t('balance.stake_success_modal.text', {
                    amount: omitZeros(stakeAmount),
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
    }, [
        t,
        title,
        stakeAmount,
        authType,
        stakingContract,
        shareAssetId,
        refreshTokensBalance,
        setModalVisibility,
        setPageState,
    ]);
};

export default useStakeFarmTokens;
