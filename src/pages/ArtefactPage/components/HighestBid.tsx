import { Trans } from 'react-i18next';

import useCurrentAuctionBids from '../hooks/useCurrentAuctionBids';
import { getHighestBidAmount } from '../utils';
import PriceLabel from './PriceLabel';

const HighestBid = (): JSX.Element => {
    const currentAuctionOpenBids = useCurrentAuctionBids({ status: 'open' });

    return (
        <PriceLabel label={<Trans ns="AnimalPage" i18nKey="highest_bid" />}>
            {getHighestBidAmount(currentAuctionOpenBids, 'EGG') ?? <Trans ns="AnimalPage" i18nKey="no_bids" />}
        </PriceLabel>
    );
};

export default HighestBid;
