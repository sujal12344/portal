import React from 'react';
import { Trans } from 'react-i18next';
import { Alert } from 'reactstrap';

import useAuth from '$/hooks/useAuth';
import { useEggPrice, useWavesPrice } from '$/hooks/exchangers/prices';

import useBidHandlers from '../hooks/useBidHandlers';
import useItemOwnership from '../hooks/useItemOwnership';
import useCurrentAuctionBids from '../hooks/useCurrentAuctionBids';
import BidOption from './BidOption';

const CurrentAuction = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { owner } = useItemOwnership();
    const currentAuctionBids = useCurrentAuctionBids();

    const { cancelBid, acceptBid } = useBidHandlers();

    const { data: wavesPrice = 0 } = useWavesPrice();
    const { data: eggPrice = 0 } = useEggPrice();

    if (currentAuctionBids.length === 0) {
        return (
            <Alert color="warning text-center" style={{ fontSize: '16px' }}>
                <Trans i18nKey="duckpage.auction.no_bids_yet" />
            </Alert>
        );
    }

    return (
        <>
            <div className="bids__section-caption">
                <Trans i18nKey="duckpage.auction.current_auction" />
            </div>

            {currentAuctionBids.length > 0 && (
                <div className="bids__section-items">
                    {currentAuctionBids.map((bid) => (
                        <BidOption
                            currentAuction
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
            )}
        </>
    );
};

export default CurrentAuction;
