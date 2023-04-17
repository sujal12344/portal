import React from 'react';
import './Yan.scss';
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

import YanDescription from './YanDescription';
import YanCard from './YanCard';
import PlaceBidModal from './PlaceBidModal';
import YanSteps from './YanSteps';
import YanFaq from './YanFaq';
import YanCountdown from './YanCountdown';
import { checkIsAuctionActive } from '../utils';
import YAN_AUCTION_ID from './auction-id';

interface IProps {
    auth: any;
    i18n: any;
    t: any;
    source: string;
    quoteTitle: string;
    quoteContent: string;
    quoteName: string;
    quoteText: string;
    dividerSource: string;
    step3: string;
    question: string;
}

interface IState {
    wavesPrice: number;
    redirectUrl: string | null;
    bids: IAuctionBidForAsset[];
    isAuctionActive: boolean | null;
}

const YAN_DUCK_ID = 't432dfNL3kanoHyzVukMS15zyiW1XSC9nG7rNYmmYZe';

class Yan extends React.Component<IProps, IState> {
    state = {
        wavesPrice: 0,
        redirectUrl: null,
        bids: [],
        isAuctionActive: null,
    };

    componentDidMount() {
        this.updateBids();
        this.updateWavesPrice();
        checkIsAuctionActive(YAN_AUCTION_ID).then((isAuctionActive) => this.setState({ isAuctionActive }));
    }

    async updateWavesPrice() {
        const wavesPrice = await pricesAndBalanceService.getWavesPrice();
        this.setState({
            wavesPrice,
        });
    }

    async updateBids() {
        const bids = await auctionService.fetchBidsForAsset(YAN_DUCK_ID);
        this.setState({
            bids,
        });
    }

    startPlaceBid = async () => {
        if (!this.state.isAuctionActive) return;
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
                redirectUrl: `/login?returnUrl=${encodeURIComponent('/pokraslampas?placeBid=true')}`,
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
                redirectUrl: `/login?returnUrl=${encodeURIComponent('/pokraslampas?placeBid=true')}`,
            });
        }
    };

    setLanguage(lang) {
        this.props.i18n.changeLanguage(lang);
    }

    render() {
        return (
            <>
                {this.state.redirectUrl && <Redirect to={`${this.state.redirectUrl}`} />}
                <div
                    className="jackpot-intro content-wrapper yan"
                    style={{ backgroundImage: `url("/img/yan/yan-bg-high-1920.png")` }}
                >
                    <div className="jackpot-intro__background__block">
                        <div className="container jackpot-header">
                            <a target="_blank" href="https://wavesducks.com/" rel="noreferrer">
                                <img alt="Waves Ducks" src="/img/pokras/pokras-wavesducks-logo.svg" />
                            </a>
                            <div>
                                <span
                                    role="none"
                                    onClick={() => this.setLanguage('ru')}
                                    className={`lang-picker ${this.props.i18n.language === 'ru' ? 'active' : ''}`}
                                >
                                    RU
                                </span>{' '}
                                /&nbsp;
                                <span
                                    role="none"
                                    onClick={() => this.setLanguage('en')}
                                    className={`lang-picker ${this.props.i18n.language === 'en' ? 'active' : ''}`}
                                >
                                    EN
                                </span>
                            </div>
                            <button
                                type="button"
                                className="btn jackpot-card__info--button button-small jackpot-card__info--button-yellow"
                                onClick={() => this.startPlaceBid()}
                            >
                                {this.props.t('super_rare.yan.place_bid_button')}
                            </button>
                        </div>

                        <div className="container jackpot-intro__content-row">
                            <div className="jackpot-intro__background-crowd">
                                <img alt="yan" src="/img/yan/yan-duck.svg" />
                            </div>
                            <div className="jackpot-intro__content">
                                <div className="jackpot-intro__background-title">
                                    {this.props.t('super_rare.yan.banner_title')}
                                </div>
                                <div className="jackpot-intro__background-desc">
                                    {this.props.t('super_rare.yan.banner_subtitle_1')}
                                </div>
                                <img
                                    className="jackpot-intro__background-divider"
                                    alt="divider"
                                    src="/img/yan/yan-divider.svg"
                                />
                                <div className="jackpot-intro__background-desc">
                                    {this.props.t('super_rare.yan.banner_subtitle_2')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <YanDescription />

                    {this.state.isAuctionActive ? <YanCountdown /> : null}

                    <YanCard
                        t={this.props.t}
                        buyOut={this.buyOut}
                        bids={this.state.bids}
                        wavesPrice={this.state.wavesPrice}
                        placeBid={this.startPlaceBid}
                        isAuctionActive={this.state.isAuctionActive}
                    />

                    <YanSteps question={this.props.t('super_rare.yan.steps_question')} />
                </div>

                <YanFaq
                    source="/img/yan/faq-image.svg"
                    quoteTitle=""
                    quoteContent={this.props.t('super_rare.yan.quote_text')}
                    quoteName={this.props.t('super_rare.yan.quote_author_name')}
                    quoteText={this.props.t('super_rare.yan.quote_author_occupation')}
                    dividerSource="/img/yan/yan-divider.svg"
                />
                <ToastContainer />
            </>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(Yan));
