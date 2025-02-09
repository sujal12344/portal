import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';

import swal from '@sweetalert/with-react';

import { bidsForAssetQueryKey } from '$/hooks/auctions/useBidsForAsset';
import { userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { disabledCancelAuctionBtnAtom } from '../state/view-states';
import usePageData from './usePageData';

const useCancelAuction = (): {
    cancelAuction: () => Promise<void>;
    tryCancelAuction: () => Promise<void>;
} => {
    const { t } = useTranslation();

    const { authType, userAddress } = useAuth();
    const { artefact: item } = usePageData();
    const invalidateQueryCache = useInvalidateQueryCache();

    const [disabledCancelAuctionBtn, setDisabledCancelAuctionBtn] = useRecoilState(disabledCancelAuctionBtnAtom);

    const cancelAuction = useEffectiveCallback(async () => {
        if (disabledCancelAuctionBtn) return;

        setDisabledCancelAuctionBtn(true);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelAuction,
                authType,
                item?.auction?.auctionId,
            );
            await waitForTransaction();
            await invalidateQueryCache(
                artefactQueryKey(item?.assetId ?? ''),
                bidsForAssetQueryKey(item?.assetId ?? ''),
                userWavesBalanceQueryKey(userAddress),
            );

            showSuccessMessage(t, 'duckpage.auction.canceled_auction');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledCancelAuctionBtn(false);
    });

    const tryCancelAuction = useEffectiveCallback(async () => {
        const res = await swal({
            title: t('common.are_you_sure'),
            text: t('duckpage.confirm_auction_cancel'),
            icon: 'info',
            buttons: {
                cancel: {
                    text: t('common.cancel'),
                    value: null,
                    visible: true,
                    className: '',
                    closeModal: true,
                },
                confirm: {
                    text: t('duckpage.confirm_auction_cancel_btn'),
                    value: true,
                    visible: true,
                    className: 'bg-success',
                    closeModal: false,
                },
            },
        });

        if (res) {
            await cancelAuction();
            swal({
                text: t('duckpage.auction.canceled'),
                buttons: {
                    cancel: t('common.cancel'),
                },
            });
        } else {
            swal.close();
        }
    });

    return {
        cancelAuction,
        tryCancelAuction,
    };
};

export default useCancelAuction;
