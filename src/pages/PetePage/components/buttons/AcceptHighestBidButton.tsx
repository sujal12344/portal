import React from 'react';
import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { getHighestBid } from '../../utils';
import useBidHandlers from '../../hooks/useBidHandlers';
import useCurrentAuctionBids from '../../hooks/useCurrentAuctionBids';
import ActionButton from './ActionButton';

const AcceptHighestBidButton = (): JSX.Element => {
    const currentAuctionBids = useCurrentAuctionBids();
    const currentAuctionOpenBids = useCurrentAuctionBids({ status: 'open' });
    const { acceptBid } = useBidHandlers();

    const acceptHighestBid = useEffectiveCallback(() => {
        const { auctionId, bidId } = getHighestBid(currentAuctionBids);
        acceptBid(auctionId, bidId);
    });

    return (
        <ActionButton onClick={acceptHighestBid} disabled={currentAuctionOpenBids.length === 0}>
            <Trans i18nKey="duckpage.auction.accept_highest" />
        </ActionButton>
    );
};

export default AcceptHighestBidButton;
