import React from 'react';
import { Trans } from 'react-i18next';

import { getHighestBidAmount } from '../utils';
import useCurrentAuctionBids from '../hooks/useCurrentAuctionBids';
import PriceLabel from './PriceLabel';

const HighestBid = (): JSX.Element => {
    const currentAuctionOpenBids = useCurrentAuctionBids({ status: 'open' });

    return (
        <PriceLabel label={<Trans i18nKey="duckpage.highest_bid" />}>
            {getHighestBidAmount(currentAuctionOpenBids, 'EGG') ?? <Trans i18nKey="duckpage.no_bids" />}
        </PriceLabel>
    );
};

export default HighestBid;
