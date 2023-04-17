import React from 'react';
import './Pokras.scss';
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

import PokrasDescription from './PokrasDescription';
import PokrasCard from './PokrasCard';
import PlaceBidModal from './PlaceBidModal';
import PokrasSteps from './PokrasSteps';
import PokrasFaq from './PokrasFaq';
import PokrasCountdown from './PokrasCountdown';
import { checkIsAuctionActive } from '../utils';
import POKRAS_AUCTION_ID from './auction-id';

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

const POKRAS_DUCK_ID = 'DkZ387c4MtKySzQha3z9hpjuQbKwTPRXG24WhypW86uo';

class Pokras extends React.Component<IProps, IState> {
    state = {
        wavesPrice: 0,
        redirectUrl: null,
        bids: [],
        isAuctionActive: null,
    };

    componentDidMount() {
        this.updateBids();
        this.updateWavesPrice();
        checkIsAuctionActive(POKRAS_AUCTION_ID).then((isAuctionActive) => this.setState({ isAuctionActive }));
    }

    async updateWavesPrice() {
        const wavesPrice = await pricesAndBalanceService.getWavesPrice();
        this.setState({
            wavesPrice,
        });
    }

    async updateBids() {
        const bids = await auctionService.fetchBidsForAsset(POKRAS_DUCK_ID);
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
                    className="jackpot-intro content-wrapper"
                    style={{ backgroundImage: `url("/img/pokras/1920-bg-high.png")` }}
                >
                    <div
                        className="jackpot-intro__background__block"
                        style={{ backgroundImage: `url("/img/pokras/banner-1920-bg.svg")` }}
                    >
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
                                {this.props.t('super_rare.pokras.place_bid_button')}
                            </button>
                        </div>

                        <div className="jackpot-intro__background-title">
                            {this.props.t('super_rare.pokras.banner_title')}
                        </div>
                        <div className="jackpot-intro__background-desc">
                            {this.props.t('super_rare.pokras.banner_subtitle_1')}
                        </div>
                        <img
                            className="jackpot-intro__background-divider"
                            alt="divider"
                            src="/img/pokras/pokras-divider.svg"
                        />
                        <div className="jackpot-intro__background-desc">
                            {this.props.t('super_rare.pokras.banner_subtitle_2')}
                        </div>
                        <div className="container jackpot-intro__background-crowd">
                            <img alt="pokras-banner" src="/img/pokras/pokras-banner.svg" />
                        </div>
                    </div>

                    <PokrasDescription />

                    {this.state.isAuctionActive ? <PokrasCountdown /> : null}

                    <PokrasCard
                        t={this.props.t}
                        buyOut={this.buyOut}
                        bids={this.state.bids}
                        wavesPrice={this.state.wavesPrice}
                        placeBid={this.startPlaceBid}
                        isAuctionActive={this.state.isAuctionActive}
                    />

                    <PokrasSteps question={this.props.t('super_rare.pokras.steps_question')} />
                </div>

                <PokrasFaq
                    source="/img/pokras/pokras-faq-image.svg"
                    quoteTitle=""
                    quoteContent={this.props.t('super_rare.pokras.quote_text')}
                    quoteName={this.props.t('super_rare.pokras.quote_author_name')}
                    quoteText={this.props.t('super_rare.pokras.quote_author_occupation')}
                    dividerSource="/img/pokras/pokras-divider.svg"
                />
                <ToastContainer />
            </>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(Pokras));
