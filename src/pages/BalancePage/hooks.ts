import { ChangeEvent, RefObject, SyntheticEvent, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';
import { useSelector } from 'react-redux';
import { useSetRecoilState } from 'recoil';

import type { Assets } from '$shared/constants';
import { ONE_MINUTE } from '$shared/constants';
import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { ASYNC_STATE } from '$/constants';
import { collectiveFarmsBalanceQueryKey } from '$/hooks/farms/useCollectiveFarmsBalance';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useRangeWithInput from '$/hooks/useRangeWithInput';
import useWindowSize from '$/hooks/useWindowSize';
import pricesBalanceService from '$/services/api/prices-and-balance';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authAddressSelector, authTypeSelector } from '$/store/selectors';
import { toFixed8 } from '$/utils/formatNumber';
import showError from '$/utils/showError';
import { sweetSuccess } from '$/wrappers/swal';

import { useImageCacheReset } from '../DuckPage/hooks';
import { balancesState } from './state';

const userTokenBalanceQueryKey = (currency: keyof Assets, authAddress: addressId): string[] => [
    'user-token-balance',
    currency,
    authAddress,
];

export const useBalance = (assetName: keyof Assets, prop?: { withoutPrice: boolean }) => {
    const { userAddress } = useAuth();

    return useQuery(
        userTokenBalanceQueryKey(assetName, userAddress),
        async () => {
            const tokenBalance = await pricesBalanceService.getTokenBalance(assetName, userAddress);

            if (prop?.withoutPrice) {
                return { ...tokenBalance, price: 0 };
            }

            const { price, decimals } = await pricesBalanceService.getAssetPrice(assetName);
            return { ...tokenBalance, price: price / decimals };
        },
        {
            placeholderData: { ...pricesBalanceService.getTokenInfo(assetName), balance: 0, price: 0 },
            staleTime: ONE_MINUTE,
        },
    );
};

export const useRefreshCFTokensBalance = (): (() => Promise<void[]>) => {
    const userAddress = useSelector(authAddressSelector);
    return useInvalidateQueryCache(collectiveFarmsBalanceQueryKey(userAddress));
};

export const useIsMobile = (): boolean => {
    const { width } = useWindowSize();

    return width <= 1024;
};

export const useSliderHandler = ({
    limit = 0,
}: {
    limit?: number;
}): {
    value: number;
    rangeRef: RefObject<HTMLInputElement>;
    inputRef: RefObject<HTMLInputElement>;
    onRangeChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
} => {
    const [value, setValue] = useState(0);

    const handleRangeWithInputChange = useCallback(
        ({ currentTarget: { value: inputValue } }: SyntheticEvent<HTMLInputElement>) => {
            const newValue = Number(inputValue);

            if (newValue > limit) {
                setValue(limit);
            } else if (newValue < 0) {
                setValue(0);
            } else {
                setValue(newValue);
            }
        },
        [limit],
    );
    const { rangeRef, inputRef, onRangeChange, onInputChange } = useRangeWithInput(
        handleRangeWithInputChange,
        toFixed8,
    );

    return {
        value,
        rangeRef,
        inputRef,
        onRangeChange,
        onInputChange,
    };
};

export const useClaimReward = (collectiveFarmBalance: CollectiveFarmBalance): (() => Promise<void>) => {
    const { stakingContract, title } = collectiveFarmBalance;

    const { t } = useTranslation();
    const setPageState = useSetRecoilState(balancesState);
    const authType = useSelector(authTypeSelector);
    const refreshTokensBalance = useRefreshCFTokensBalance();

    return useCallback(async () => {
        try {
            setPageState(ASYNC_STATE.LOADING);
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.claimReward,
                authType,
                stakingContract,
            );
            await waitForTransaction();

            sweetSuccess({
                title: t('balance.claim_reward_success_modal.title'),
                text: t('balance.claim_reward_success_modal.text', { farmTitle: title }),
            });
            await refreshTokensBalance();
            setPageState(ASYNC_STATE.SUCCESS);
        } catch (e) {
            const error = e as Error;
            setPageState(ASYNC_STATE.FAILURE);
            showErrorMessage(t, error.message ?? '', e);
        }
    }, [t, authType, title, stakingContract, refreshTokensBalance, setPageState]);
};

export const usePetesHandler = (): {
    handleClaim: () => void;
    handleStake: (amount: number) => void;
    handleStakeNFT: (nftId: string) => void;
    handleUnstake: (amount: number) => void;
    handleUnstakeNFT: (nftId: string) => void;
} => {
    const { t } = useTranslation();
    const imageCacheReset = useImageCacheReset();

    const authType = useSelector(authTypeSelector);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const processWaitForTransaction = async (process: any, amount: any = null, trad = 'pete_stake') => {
        try {
            const { waitForTransaction } = amount
                ? await transactionService.invokeAuthService(process, authType, amount)
                : await transactionService.invokeAuthService(process, authType);

            await waitForTransaction();
            imageCacheReset();
            showSuccessMessage(t, `portfolio.${trad}`, { duckName: 'PETE' });
        } catch (err) {
            showError(err, t);
        }
    };
    const handleClaim = useEffectiveCallback(async () => processWaitForTransaction(authService.claimPete));
    const handleStake = useEffectiveCallback(async (amount) =>
        processWaitForTransaction(authService.stakePete, amount),
    );
    const handleStakeNFT = useEffectiveCallback(async (nftId) =>
        processWaitForTransaction(authService.stakeNFTPete, nftId),
    );

    const handleUnstake = useEffectiveCallback(async (amount) =>
        processWaitForTransaction(authService.unstakePete, amount, 'pete_unstake'),
    );

    const handleUnstakeNFT = useEffectiveCallback(async (nftId) =>
        processWaitForTransaction(authService.unstakeNFTPete, nftId, 'pete_unstake'),
    );

    return { handleClaim, handleStake, handleStakeNFT, handleUnstake, handleUnstakeNFT };
};
