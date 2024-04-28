import React from 'react';
import { Link } from 'react-router-dom';
import Jdenticon from 'react-jdenticon';
import { Button } from 'reactstrap';

import { WAVES_DECIMALS } from '$shared/constants';

import { shortAddress } from '$/services/utils';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const BidOption = (props: any): JSX.Element => {
    const bidAssetName = props.bid.eggSell ? 'EGG' : 'WAVES';
    const assetPrice = props.bid.eggSell ? props.eggPrice : props.wavesPrice;

    return (
        <div className="bids__item bid-item">
            <div className="bid-item__icon">
                <Jdenticon style={{ display: 'inline' }} size="44" value={props.bid.author} />
            </div>
            <div className="bid-item__name">
                <Link target="_blank" to={`/portfolio/${props.bid.author}`}>
                    {shortAddress(props.bid.author)}
                </Link>
            </div>
            <div className="bid-item__price-col">
                <div className="bid-item__price-wws">
                    {(props.bid.amount / WAVES_DECIMALS).toFixed(3)} {bidAssetName}
                </div>
                <div className="bid-item__price-usd">
                    ${((props.bid.amount / WAVES_DECIMALS) * assetPrice).toFixed(4)}
                </div>
            </div>
            <div className="bid-item__price-buttons">
                {props.bid.status === 'open' && (
                    <span className="badge badge-info">{props.bid.status.toUpperCase()}</span>
                )}
                {props.bid.status === 'cancelled' && (
                    <span className="badge badge-danger">{props.bid.status.toUpperCase()}</span>
                )}
                {props.bid.status === 'finished' && (
                    <span className="badge badge-success">{props.bid.status.toUpperCase()}</span>
                )}

                {props.bid.status === 'open' &&
                    props.currentAuction === true &&
                    props.duckOwner === props.currentUserAddress && (
                        <Button
                            onClick={() => props.acceptBid(props.bid.auctionId, props.bid.bidId)}
                            className="bid-item__price-button bid-item__price-button--accept"
                        >
                            <em className="fas fa-check" />
                        </Button>
                    )}

                {props.bid.status === 'open' && props.bid.author === props.currentUserAddress && (
                    <Button
                        onClick={() => props.cancelBid(props.bid.auctionId, props.bid.bidId)}
                        className="bid-item__price-button bid-item__price-button--close"
                    >
                        <em className="fas fa-times" />
                    </Button>
                )}
            </div>
        </div>
    );
};

export default BidOption;
