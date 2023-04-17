import React from 'react';
import './SpencerX.scss';
import '../SuperRare.scss';
import { bindActionCreators } from 'redux';
import { withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { Redirect } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';

import type { IAuctionBidForAsset } from '$shared/types';

import * as actions from '$/store/actions/actions';
import auctionService from '$/services/api/auctions';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

import SpencerXDescription from './SpencerXDescription';
import SpencerXCard from './SpencerXCard';
import SpencerXSteps from './SpencerXSteps';
import SpencerXHatching from './SpencerXHatching';
import SpencerXFaq from './SpencerXFaq';
import PlaceBidModal from './PlaceBidModal';
import SpencerXCountdown from './SpencerXCountdown';
import { checkIsAuctionActive } from '../utils';
import SPENCER_AUCTION_ID from './auction-id';

interface IProps {
    auth: any;
    t: any;
}

interface IState {
    wavesPrice: number;
    redirectUrl: string | null;
    bids: IAuctionBidForAsset[];
    isAuctionActive: boolean | null;
}

const SPENCER_DUCK_ID = 'dKPX4pjtzynt9Zz3YZDVgHasMR45g8DrhNpF7SvMXtX';

class SpencerX extends React.Component<IProps, IState> {
    state = {
        wavesPrice: 0,
        redirectUrl: null,
        bids: [],
        isAuctionActive: null,
    };

    componentDidMount() {
        this.updateBids();
        this.updateWavesPrice();
        checkIsAuctionActive(SPENCER_AUCTION_ID).then((isAuctionActive) => this.setState({ isAuctionActive }));
    }

    async updateWavesPrice() {
        const wavesPrice = await pricesAndBalanceService.getWavesPrice();
        this.setState({
            wavesPrice,
        });
    }

    async updateBids() {
        const bids = await auctionService.fetchBidsForAsset(SPENCER_DUCK_ID);
        this.setState({
            bids,
        });
    }

    startPlaceBid = async () => {
        if (this.props.auth && this.props.auth.address) {
            const placeBidModal = new PlaceBidModal({
                t: this.props.t,
                wavesPrice: this.state.wavesPrice,
                auth: this.props.auth,
                buyOut: false,
            });
            placeBidModal.fire();
        } else {
            this.setState({
                redirectUrl: `/login?returnUrl=${encodeURIComponent('/spencerx?placeBid=true')}`,
            });
        }
    };

    buyOut = async () => {
        if (!this.state.isAuctionActive) return;
        if (this.props.auth && this.props.auth.address) {
            const placeBidModal = new PlaceBidModal({
                t: this.props.t,
                wavesPrice: this.state.wavesPrice,
                auth: this.props.auth,
                buyOut: true,
            });
            placeBidModal.fire();
        } else {
            this.setState({
                redirectUrl: `/login?returnUrl=${encodeURIComponent('/spencerx?placeBid=true')}`,
            });
        }
    };

    render() {
        return (
            <>
                {this.state.redirectUrl && <Redirect to={`${this.state.redirectUrl}`} />}
                <div
                    className="jackpot-intro content-wrapper"
                    style={{ backgroundImage: `url("/img/spencerx/light-bg.svg")` }}
                >
                    <div
                        className="jackpot-intro__background__block"
                        style={{ backgroundImage: `url("/img/spencerx/bg-1920-bg.svg")` }}
                    >
                        <div className="container jackpot-header">
                            <a target="_blank" href="https://wavesducks.com/" rel="noreferrer">
                                <img alt="Waves Ducks" src="/img/spencerx/wavesducks-logo.svg" />
                            </a>
                            <button
                                type="button"
                                className="btn jackpot-card__info--button button-small jackpot-card__info--button-red"
                                onClick={this.startPlaceBid}
                            >
                                place a bid
                            </button>
                        </div>
                        <div className="jackpot-intro__background-title">SpencerX</div>
                        <div className="jackpot-intro__background-desc">TikTok`s BeatBoxing Celebrity</div>
                        <img
                            className="jackpot-intro__background-divider"
                            alt="divider"
                            src="/img/spencerx/divider.svg"
                        />
                        <div className="jackpot-intro__background-desc">enters the waves ducks metaverse</div>
                        <div className="container jackpot-intro__background-crowd">
                            <img alt="Spenser_X" src="/img/spencerx/Spenser_X_copy_23_1-small.svg" />
                            <img alt="Spenser_X" src="/img/spencerx/Spenser_X_copy_25-small.svg" />
                            <img alt="Spenser_X" src="/img/spencerx/Spenser_X_copy_24-small.png" />
                            {/* TODO: reexport images as png */}
                            <img alt="Spenser_X" src="/img/spencerx/Spenser_X_copy_26-small.svg" />
                        </div>
                    </div>

                    <SpencerXDescription />
                    {this.state.isAuctionActive ? <SpencerXCountdown /> : null}
                    <SpencerXCard
                        t={this.props.t}
                        buyOut={this.buyOut}
                        bids={this.state.bids}
                        wavesPrice={this.state.wavesPrice}
                        placeBid={this.startPlaceBid}
                        isAuctionActive={this.state.isAuctionActive}
                    />
                    <SpencerXSteps question="How to buy the unique Super Rare SpencerX Duck?" />
                </div>

                <SpencerXHatching />
                <SpencerXFaq
                    source="/img/spencerx/faq-image.svg"
                    quoteTitle="Waves Ducks have done a really great job!"
                    quoteContent="They provided an immersive experience for creators to create their own unique experiences by implementing a fun way to earn and buy NFTs where players can collect rewards and later turn them into real cash"
                    quoteName="SpencerX"
                    quoteText="the TikTok beatboxer"
                    dividerSource="/img/spencerx/divider.svg"
                />
                <ToastContainer />
            </>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(SpencerX));
