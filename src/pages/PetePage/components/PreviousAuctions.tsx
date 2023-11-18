import React from 'react';
import { Trans } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import { useEggPrice, useWavesPrice } from '$/hooks/exchangers/prices';

import useBidHandlers from '../hooks/useBidHandlers';
import useItemOwnership from '../hooks/useItemOwnership';
import usePreviousAuctionsBids from '../hooks/usePreviousAuctionsBids';
import BidOption from './BidOption';

const PreviousAuctions = (): JSX.Element | null => {
    const { userAddress } = useAuth();
    const { owner } = useItemOwnership();
    const previousAuctionBids = usePreviousAuctionsBids();

    const { cancelBid, acceptBid } = useBidHandlers();

    const { data: wavesPrice = 0 } = useWavesPrice();
    const { data: eggPrice = 0 } = useEggPrice();

    if (previousAuctionBids.length === 0) {
        return null;
    }

    return (
        <>
            <div className="bids__section-caption">
                <Trans i18nKey="duckpage.auction.previous_auctions" />
            </div>

            <div className="bids__section-items">
                {previousAuctionBids.map((bid) => (
                    <BidOption
                        currentAuction={false}
                        wavesPrice={wavesPrice}
                        eggPrice={eggPrice}
                        duckOwner={owner}
                        currentUserAddress={userAddress}
                        acceptBid={acceptBid}
                        cancelBid={cancelBid}
                        bid={bid}
                        key={bid.bidId}
                    />
                ))}
            </div>
        </>
    );
};

export default PreviousAuctions;
