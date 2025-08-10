import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

import { IAuctionBidForAsset } from '$shared/types';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import { authTypeSelector } from '$/store/selectors';
import showError from '$/utils/showError';

import useBids from './useBids';

const useBidsData = (): { bids: IAuctionBidForAsset[]; cancelBid: (auctionId: string, bidId: string) => void } => {
    const queryClient = useQueryClient();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation('AnimalPage');

    const { bids } = useBids();

    const authType = useSelector(authTypeSelector);

    const cancelBid = useEffectiveCallback(async (auctionId, bidId) => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.cancelBid,
                authType,
                auctionId,
                bidId,
            );

            await waitForTransaction();
            await queryClient.invalidateQueries({ queryKey: ['duck-details', nftId] });
            await queryClient.invalidateQueries({ queryKey: ['bids-for-asset', nftId] });

            showSuccessMessage(t, 'auction.canceled_bid');
        } catch (err) {
            showError(err, t);
        }
    });

    return { bids, cancelBid };
};

export default useBidsData;
