import { useTranslation } from 'react-i18next';
import { useRecoilState } from 'recoil';

import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import { bidsForAssetQueryKey } from '$/hooks/auctions/useBidsForAsset';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances/useBalance';

import { disabledCancelBidAtom } from '../state/view-states';
import usePageData from './usePageData';

const useBidHandlers = (): {
    acceptBid: (auctionId: auctionId, bidId: bidId) => void;
    cancelBid: (auctionId: auctionId, bidId: bidId) => void;
} => {
    const { t } = useTranslation();

    const { artefact } = usePageData();
    const [disabledCancelBid, setDisabledCancelBid] = useRecoilState(disabledCancelBidAtom);
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(
        artefactQueryKey(artefact?.assetId ?? ''),
        bidsForAssetQueryKey(artefact?.assetId ?? ''),
        userEGGBalanceQueryKey(userAddress),
        userWavesBalanceQueryKey(userAddress),
    );

    const acceptBid = useEffectiveCallback(async (auctionId: auctionId, bidId: bidId) => {
        if (disabledCancelBid || artefact?.assetId == null) return;

        setDisabledCancelBid(true);
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.acceptBid,
                authType,
                auctionId,
                artefact?.assetId,
                bidId,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'duckpage.auction.bid_accepted');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    const cancelBid = useEffectiveCallback(async (auctionId: auctionId, bidId: bidId) => {
        if (disabledCancelBid) return;

        setDisabledCancelBid(true);

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelBid,
                authType,
                auctionId,
                bidId,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'duckpage.auction.canceled_bid');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabledCancelBid(false);
    });

    return {
        acceptBid,
        cancelBid,
    };
};

export default useBidHandlers;
