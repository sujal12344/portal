import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';

import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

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
    const { t } = useTranslation(['AnimalPage', 'translations'], { nsMode: 'fallback' });

    const { authType, userAddress } = useAuth();
    const { pete: item } = usePageData();
    const invalidateQueryCache = useInvalidateQueryCache();

    const [disabledCancelAuctionBtn, setDisabledCancelAuctionBtn] = useRecoilState(disabledCancelAuctionBtnAtom);

    const cancelAuction = useEffectiveCallback(async () => {
        if (disabledCancelAuctionBtn) return;

        setDisabledCancelAuctionBtn(true);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelAuction,
                authType,
                item?.auctionId,
            );
            await waitForTransaction();
            await invalidateQueryCache(
                artefactQueryKey(item?.assetId ?? ''),
                bidsForAssetQueryKey(item?.assetId ?? ''),
                userWavesBalanceQueryKey(userAddress),
            );

            showSuccessMessage(t, 'auction.canceled_auction');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledCancelAuctionBtn(false);
    });

    const tryCancelAuction = useEffectiveCallback(async () => {
        const swal = withReactContent(Swal);
        const res = await swal.fire({
            title: t('common.are_you_sure'),
            text: t('confirm_auction_cancel', { ns: 'AnimalPage' }),
            icon: 'info',
            showCancelButton: true,
            cancelButtonText: t('common.cancel'),
            confirmButtonText: t('confirm_auction_cancel_btn', { ns: 'AnimalPage' }),
            customClass: {
                confirmButton: 'bg-success',
                cancelButton: '',
            },
        });

        if (res.isConfirmed) {
            await cancelAuction();
            swal.fire({
                text: t('auction.canceled'),
                showCancelButton: true,
                cancelButtonText: t('common.cancel'),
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
