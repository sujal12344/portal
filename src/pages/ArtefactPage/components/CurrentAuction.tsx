import { Trans, useTranslation } from 'react-i18next';
import { Alert } from 'reactstrap';

import { useEggPrice, useWavesPrice } from '$/hooks/exchangers/prices';
import useAuth from '$/hooks/useAuth';

import useBidHandlers from '../hooks/useBidHandlers';
import useCurrentAuctionBids from '../hooks/useCurrentAuctionBids';
import useItemOwnership from '../hooks/useItemOwnership';
import BidOption from './BidOption';
import { AuctionData } from '$shared/types/auctions';
import { getPrice } from '$/utils/ducks';
import st from './artefacts.module.css';

const CurrentAuction = ({ auctionData }: { auctionData?: AuctionData }): JSX.Element => {
    const { userAddress } = useAuth();
    const { owner } = useItemOwnership();
    const currentAuctionBids = useCurrentAuctionBids();
    const { t } = useTranslation();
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
                    {auctionData && (
                        <div className={st.auctionPrices}>
                            <span>
                                {t('duckpage.main_tab.on_sale.statistics.initial_price')}{' '}
                                {getPrice(auctionData.startPrice, auctionData.currency !== 'WAVES')}
                            </span>
                            <span>
                                {t('duckpage.main_tab.on_sale.statistics.buyout_price')}{' '}
                                {getPrice(auctionData.instantPrice, auctionData.currency !== 'WAVES')}
                            </span>
                        </div>
                    )}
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
