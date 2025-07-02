import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';

import { bidsForAssetQueryKey } from '$/hooks/auctions/useBidsForAsset';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { disabledInstantBuyBtnAtom } from '../state/view-states';
import usePageData from './usePageData';

const useInstantBuy = (): {
    instantBuy: () => Promise<void>;
} => {
    const { t } = useTranslation('AnimalPage');

    const { artefact: item } = usePageData();

    const [disabledInstantBuyBtn, setDisabledInstantBuyBtn] = useRecoilState(disabledInstantBuyBtnAtom);
    const invalidateQueryCache = useInvalidateQueryCache();

    const { authType, needAuth, userAddress } = useAuth();

    const instantBuy = useEffectiveCallback(async () => {
        if (needAuth()) return;
        if (disabledInstantBuyBtn) return;

        setDisabledInstantBuyBtn(true);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.instantBuy,
                authType,
                item?.auction?.auctionId ?? '',
                item?.assetId ?? '',
                item?.auction?.instantPrice ?? Infinity,
                item?.auction?.currency === 'EGG',
            );
            await waitForTransaction();
            await invalidateQueryCache(
                artefactQueryKey(item?.assetId ?? ''),
                bidsForAssetQueryKey(item?.assetId ?? ''),
                userEGGBalanceQueryKey(userAddress),
                userWavesBalanceQueryKey(userAddress),
            );
            showSuccessMessage(t, 'auction.bought_instantly');
        } catch (e: Error | unknown) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledInstantBuyBtn(false);
    });

    return {
        instantBuy,
    };
};

export default useInstantBuy;
