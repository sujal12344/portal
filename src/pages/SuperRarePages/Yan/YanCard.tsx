import React, { createRef, FC, MouseEvent } from 'react';
import Jdenticon from 'react-jdenticon';
import { useTranslation } from 'react-i18next';

import useOnEnter from '$/hooks/useOnEnter';
import { copyToClipboard, shortAddress, showSuccessMessage } from '$/services/utils';

const INVITE_LINK = 'https://wavesducks.com/spencerx';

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

const YanCard: FC<IProps> = (props) => {
    const containerRef = createRef<HTMLDivElement>();
    const isVisible = useOnEnter(containerRef, 0.8);
    const highestBid = getHighestBid(props.bids);

    const onInviteClick = (_e: MouseEvent) => {
        copyToClipboard(INVITE_LINK);
        showSuccessMessage(props.t, 'portfolio.invitation_link_copied');
    };
    const { t } = useTranslation();

    return (
        <div className="container" ref={containerRef}>
            <div className={`jackpot-card container ${isVisible ? 'jackpot-card_entered' : ''}`}>
                {/* <div className='jackpot-card__duck' */}
                {/*     style={{backgroundImage: `url("/img/yan/yan-duck-card.svg")`}}> */}
                {/*    <img alt={`image`} className='jackpot-card__duck--tag' */}
                {/*         src={'/img/yan/yan-superrare-tag.svg'}/> */}
                {/* </div> */}

                <div className="jackpot-card__duck" style={{ backgroundColor: `#1e1e1e` }}>
                    <img alt="duck" className="jackpot-card__duck--tag" src="/img/yan/yan-superrare-tag.svg" />
                    <img alt="yan" className="jackpot-card__duck--item" src="/img/yan/yan-duck.svg" />
                    {/* <div className='jackpot-card__duck--desc'>This NFT Ducks comes with the recorded beatbox of SpencerX himself</div> */}
                </div>

                <div className="jackpot-card__info">
                    <div className="jackpot-card__info--name">
                        {t('super_rare.yan.duck_name')}
                        <div className="jackpot-card__info--name-tag">
                            {t('duck.rarity')} <strong>100%</strong>
                        </div>
                    </div>
                    <div className="jackpot-card__info--bids">{t('super_rare.yan.bids')}</div>
                    {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
                    <div className="jackpot-card__info--inviteFriends" onClick={onInviteClick}>
                        {t('super_rare.yan.invite_friends')}
                    </div>
                    <div className="jackpot-card__info--lastBid">
                        <div className="jackpot-card__info--bids">{t('super_rare.yan.highest_bid')}</div>
                        <div className="jackpot-card__info--lastBid-title">
                            {highestBid.amountInWaves.toFixed(3)} Waves
                        </div>
                        <div className="jackpot-card__info--lastBid-desc">
                            {usdFormatter.format(highestBid.amountInWaves * props.wavesPrice)}
                        </div>
                    </div>
                    <div className="jackpot-card__info--table">
                        {props.bids
                            .sort((a, b) => {
                                if (parseInt(a.amount, 10) > parseInt(b.amount, 10)) return -1;
                                if (parseInt(a.amount, 10) < parseInt(b.amount, 10)) return 1;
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
                                className="btn jackpot-card__info--button jackpot-card__info--button-yellow button__large"
                                onClick={props.placeBid}
                            >
                                {t('super_rare.yan.place_bid_button')}
                            </button>

                            <button
                                type="button"
                                onClick={props.buyOut}
                                className="btn jackpot-card__info--button jackpot-card__info--button-dark button__large"
                            >
                                {t('super_rare.yan.buyout_button')}
                            </button>
                        </>
                    ) : (
                        <button
                            disabled
                            type="button"
                            className="btn jackpot-card__info--button jackpot-card__info--button-yellow button__large"
                            onClick={(e) => e.preventDefault()}
                        >
                            {t('super_rare.sold')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default YanCard;

function getHighestBid(bids: any[]): any {
    const highestBid = bids.slice().sort((a, b) => Number(b.amount) - Number(a.amount))[0] || {
        amount: 0,
    };
    highestBid.amountInWaves = parseInt(highestBid.amount, 10) / 1e8;

    return highestBid;
}
