import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AuctionDetails, WithBids } from '$shared/types';

import CardFooter from '$/components/Cards/CardFooter';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { myBidsQueryKey } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

interface Props {
    auction: AuctionDetails & WithBids;
}

const BidItemButton = ({ auction }: Props): JSX.Element => {
    const { bids, auctionId } = auction;
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(myBidsQueryKey(userAddress));
    const [disabled, setDisabled] = useState(false);

    const myBids = useMemo(
        () => Object.values(bids).filter(({ author, status }) => status === 'open' && author === userAddress),
        [bids, userAddress],
    );

    const cancelBids = useEffectiveCallback(async () => {
        if (disabled) return;

        setDisabled(true);

        try {
            for (const { bidId } of myBids) {
                // eslint-disable-next-line no-await-in-loop
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.cancelBid,
                    authType,
                    auctionId,
                    bidId,
                );
                // eslint-disable-next-line no-await-in-loop
                await waitForTransaction();
            }
            await invalidateQueryCache();
            showSuccessMessage(t, 'duckpage.auction.canceled_bid');
        } catch (e: any) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
        setDisabled(false);
    });

    return (
        <CardFooter
            isAuth
            onClick={cancelBids}
            disabled={disabled}
            text={myBids.length > 1 ? 'Cancel bids' : 'Cancel bid'}
        />
    );
};

export default BidItemButton;
