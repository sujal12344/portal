import { Trans } from 'react-i18next';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import useBidHandlers from '../../hooks/useBidHandlers';
import useCurrentAuctionBids from '../../hooks/useCurrentAuctionBids';
import { getHighestBid } from '../../utils';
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
            <Trans ns="AnimalPage" i18nKey="auction.accept_highest" />
        </ActionButton>
    );
};

export default AcceptHighestBidButton;
