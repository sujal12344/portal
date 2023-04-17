import React, { FC, MouseEvent, useMemo, useRef } from 'react';
import { Trans } from 'react-i18next';
import Jdenticon from 'react-jdenticon';

import useOnEnter from '$/hooks/useOnEnter';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { copyToClipboard, shortAddress, showSuccessMessage } from '$/services/utils';
import ducksService from '$/services/api/ducks';

const INVITE_LINK = 'https://wavesducks.com/maikel';

const usdFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
});

interface IProps {
    t: any;
    placeBid: () => void;
    buyOut: () => void;
    wavesPrice: number;
    bids: any[];
    isAuctionActive: boolean | null;
}

const MaikelCard: FC<IProps> = (props) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const isVisible = useOnEnter(containerRef, 0.8);
    const highestBid = useMemo(() => getHighestBid(props.bids), [props.bids]);

    const onInviteClick = useEffectiveCallback((_e: MouseEvent) => {
        copyToClipboard(INVITE_LINK);
        showSuccessMessage(props.t, 'portfolio.invitation_link_copied');
    });

    return (
        <div className="container" ref={containerRef}>
            <div className={`jackpot-card container ${isVisible ? 'jackpot-card_entered' : ''}`}>
                <div className="jackpot-card__duck" style={{ backgroundColor: `rgba(184, 49, 82, 0.7)` }}>
                    <img alt="duck" className="jackpot-card__duck--tag" src="/img/spencerx/superrare-tag.svg" />
                    <img
                        alt="duck"
                        className="jackpot-card__duck--item"
                        src={ducksService.getImageByGenotype('WWMAIKEL')}
                    />
                </div>

                <div className="jackpot-card__info">
                    <div className="jackpot-card__info--name">
                        {props.t('super_rare.maikel.duck_name')}
                        <div className="jackpot-card__info--name-tag">
                            <Trans i18nKey="super_rare.maikel.rarity" />
                        </div>
                    </div>
                    <div className="jackpot-card__info--bids">{props.t('super_rare.maikel.bids')}</div>

                    {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
                    <div className="jackpot-card__info--inviteFriends" onClick={onInviteClick}>
                        {props.t('super_rare.maikel.invite_friends')}
                    </div>

                    <div className="jackpot-card__info--lastBid">
                        <div className="jackpot-card__info--bids">{props.t('super_rare.maikel.highest_bid')}</div>
                        <div className="jackpot-card__info--lastBid-title">
                            {highestBid.amountInWaves.toFixed(3)} WAVES
                        </div>
                        <div className="jackpot-card__info--lastBid-desc">
                            {usdFormatter.format(highestBid.amountInWaves * props.wavesPrice)}
                        </div>
                    </div>
                    <div className="jackpot-card__info--table">
                        {props.bids
                            .sort((a, b) => {
                                if (parseInt(a.amount, 10) > parseInt(b.amount, 10)) {
                                    return -1;
                                }

                                if (parseInt(a.amount, 10) < parseInt(b.amount, 10)) {
                                    return 1;
                                }

                                return 0;
                            })
                            .map((bid) => {
                                const bidAmountInWaves = parseInt(bid.amount, 10) / 1e8;
                                const bidAmountInUsd = bidAmountInWaves * props.wavesPrice;

                                return (
                                    <div className="jackpot-card__info--table-row" key={bid.bidId}>
                                        <div className=" jackpot-card__info--table-block jackpot-card__info--table-block-left">
                                            <Jdenticon size="32" value={bid.author} />
                                            <div className="jackpot-card__info--table-address">
                                                {shortAddress(bid.author)}
                                            </div>
                                        </div>
                                        <div className=" jackpot-card__info--table-block jackpot-card__info--table-block-right">
                                            <div className="jackpot-card__info--table-price">
                                                {bidAmountInWaves.toFixed(3)} WAVES
                                            </div>
                                            <div className="jackpot-card__info--lastBid-desc">
                                                ({usdFormatter.format(bidAmountInUsd)})
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                    {props.isAuctionActive ? (
                        <>
                            <button
                                type="button"
                                className="btn jackpot-card__info--button jackpot-card__info--button-red button__large"
                                onClick={props.placeBid}
                            >
                                {props.t('super_rare.place_bid')}
                            </button>

                            <button
                                type="button"
                                onClick={props.buyOut}
                                className="btn jackpot-card__info--button jackpot-card__info--button-dark button__large"
                            >
                                {props.t('super_rare.maikel.buyout_button')}
                            </button>
                        </>
                    ) : (
                        <button
                            disabled
                            type="button"
                            className="btn jackpot-card__info--button jackpot-card__info--button-red button__large"
                            onClick={(e) => e.preventDefault()}
                        >
                            {props.t('super_rare.sold')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default MaikelCard;

function getHighestBid(bids: any[]): any {
    const highestBid = bids.slice().sort((a, b) => Number(b.amount) - Number(a.amount))[0] || {
        amount: 0,
    };
    highestBid.amountInWaves = parseInt(highestBid.amount, 10) / 1e8;

    return highestBid;
}
