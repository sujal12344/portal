import React, { Component } from 'react';
import { Redirect } from 'react-router-dom';
import { generatePath } from 'react-router';
import { Trans, withTranslation } from 'react-i18next';
import { bindActionCreators } from 'redux';
import { Button } from 'reactstrap';
import { connect } from 'react-redux';

import swal from '@sweetalert/with-react';

import { TURTLE_COLORS } from '$shared/constants';

import oracleService from '$/services/api/oracle';
import getUrl from '$/utils/getUrl';
import * as actions from '$/store/actions/actions';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import turtlesService from '$/services/api/turtles';
import helperService from '$/services/api/helper';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import transactionService from '$/services/api/transaction';
import { ROUTES } from '$/constants';
import { ETurtleTabs } from '$/types/turtle';
import Preloader from '$/components/common/Preloader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import artefactService from '$/services/api/artefact';

import RebirthPreview from './RebirthPreview/RebirthPreview';
import RebirthPreloader from './RebirthPreloader';

import './Rebirth.scss';

class RebirthTurtlePage extends Component {
    state = {
        loaded: false,
        turtle: null,
        hideTurtle: false,
        redirectToTurtle: false,
        secondsRemaining: 180,
        canBeClaimed: false,
        rebirth: null,
        claimedResult: false,
        hasItemDouble: false,
    };

    async componentDidMount() {
        if (!this.props.auth || !this.props.auth.address) {
            this.setState({
                redirectToTurtle: true,
                loaded: true,
            });
            return;
        }
        const { nftId } = this.props.match.params;

        const nftDetails = await turtlesService.getOneAnimalDetails(nftId);
        const rebirth = await rebirthTurtleService.getRebirthTurtleByAssetOnAddress(this.props.auth.address, nftId);

        if (!rebirth || rebirth.status === 'finish') {
            this.setState({
                redirectToTurtle: true,
                loaded: true,
            });
            return;
        }

        const lastBlock = await helperService.getBlockchainLastBlockHeader();
        const canBeClaimed = lastBlock.height >= rebirth.finishBlock;
        const items = await artefactService.fetchAllArtefactsForUser(this.props.auth.address);
        const artDouble = items.filter((item) => item.type === 'ART-GIFT_DOUBL' && item.onSale !== true);
        if (artDouble.length > 0) {
            this.setState({
                hasItemDouble: true,
                artefact: artDouble[0],
            });
        }
        this.setState(
            {
                turtle: nftDetails,
                loaded: true,
                lastBlock,
                canBeClaimed,
                rebirth,
            },
            () => {
                if (!canBeClaimed) {
                    this.intervalPointer2 = setInterval(async () => {
                        const currentLastBlock = await helperService.getBlockchainLastBlockHeader();

                        this.setState({
                            lastBlock: currentLastBlock,
                            canBeClaimed: currentLastBlock.height >= rebirth.finishBlock,
                        });
                    }, 5000);

                    this.intervalPointer = setInterval(
                        () => {
                            let secondsRemaining = this.getSecondsRemaining(rebirth.finishBlock);
                            secondsRemaining = secondsRemaining < 0 ? 0 : secondsRemaining;
                            this.setState({
                                secondsRemaining,
                            });
                        },
                        1000,
                        true,
                    );
                }

                setTimeout(() => {
                    this.setState({
                        hideTurtle: true,
                    });
                }, 2900);
            },
        );
    }

    componentWillUnmount() {
        try {
            clearInterval(this.intervalPointer);
            clearInterval(this.intervalPointer2);
        } catch (e) {
            console.error(e);
        }
    }

    getSecondsRemaining(finishBlock) {
        if (!this.state.lastBlock) {
            return 180;
        }
        const currentTimestamp = Date.now();
        const timeDiff = Math.ceil((currentTimestamp - this.state.lastBlock.timestamp) / 1000);
        return (finishBlock + 1 - this.state.lastBlock.height) * 60 - timeDiff;
    }

    finishRebirth = async () => {
        try {
            const extraFee = await oracleService.getStatic('extraFee');
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishTurtleRebirth,
                this.props.auth.type,
                this.state.rebirth.initTx,
                extraFee,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            this.setState({
                claimedResult: true,
            });
            showSuccessMessage(this.props.t, 'common.loading');
            await waitForTransaction();

            const rebirth = await rebirthTurtleService.getRebirthTurtleByAssetOnAddress(
                this.props.auth.address,
                this.state.turtle.assetId,
            );
            if (rebirth?.win) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    content: <RebirthPreview prize={rebirth?.win} rebirthDetails={rebirth} />,
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            className: '',
                            closeModal: true,
                        },
                    },
                }).then((value) => {
                    switch (value) {
                        case 'close': {
                            const pathToRedirect = generatePath(ROUTES.FARM, {
                                address: this.props.auth.address,
                                tab: 'turtles',
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }

                        default:
                            swal('Congratulations');
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    finishRebirthGiftDouble = async () => {
        try {
            const extraFee = await oracleService.getStatic('extraFee');
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.finishTurtleRebirthDouble,
                this.props.auth.type,
                this.state.rebirth.initTx,
                this.state.artefact.assetId,
                extraFee,
            );
            OpenSwalWrapper(SwalType.ClaimLoader);
            this.setState({
                claimedResult: true,
            });
            showSuccessMessage(this.props.t, 'common.loading');
            await waitForTransaction();

            const rebirth = await rebirthTurtleService.getRebirthTurtleByAssetOnAddress(
                this.props.auth.address,
                this.state.turtle.assetId,
            );
            if (rebirth?.win) {
                OpenSwalWrapper(SwalType.Simple, {
                    title: 'Congratulations',
                    content: <RebirthPreview prize={rebirth?.win} rebirthDetails={rebirth} giftDouble />,
                    buttons: {
                        cancel: {
                            text: 'Close',
                            value: 'close',
                            visible: true,
                            className: '',
                            closeModal: true,
                        },
                    },
                }).then((value) => {
                    switch (value) {
                        case 'close': {
                            const pathToRedirect = generatePath(ROUTES.FARM, {
                                address: this.props.auth.address,
                                tab: 'turtles',
                            });
                            window.location.replace(pathToRedirect);
                            break;
                        }

                        default:
                            swal('Congratulations');
                    }
                });
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    render() {
        if (this.state.redirectToTurtle) {
            return (
                <Redirect to={getUrl(ROUTES.TURTLE, { nftId: this.props.match.params.nftId, tab: ETurtleTabs.MAIN })} />
            );
        }

        if (this.state.redirectToPortfolio) {
            return <Redirect to={getUrl(ROUTES.FARM, { address: this.props.auth.address })} />;
        }

        if (!this.state.loaded || !this.state.turtle) {
            return <Preloader isFullSize subText="duckpage.loading_data" textClass="mt-4" svgClass="mt-5" />;
        }

        const { animalDetails, color } = turtlesService.getAnimalParametersFromGenotype(this.state.turtle.name);
        return (
            <div className="duck-page night-theme">
                {this.state.redirectToPortfolio && <Redirect to="/portfolio" />}
                {this.state.turtle && (
                    <ContentWrapper noRightMargin>
                        <div className="duck-page__row">
                            <div className="duck-page__card-col">
                                <div
                                    className="duck-page__image-wrapper"
                                    style={{
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        display: 'flex',
                                    }}
                                >
                                    <img
                                        hidden={this.state.hideTurtle || this.state.canBeClaimed}
                                        className="duck-page__image duck-reborn"
                                        style={{ backgroundColor: `#${TURTLE_COLORS[color]}` }}
                                        src={animalDetails.image}
                                        alt={`${this.state.turtle.name} turtle`}
                                        width="460px"
                                    />

                                    {!this.state.canBeClaimed && (
                                        <img
                                            className="duck-page__image"
                                            style={{ backgroundColor: '#363B46', padding: '30px' }}
                                            src="/static/img/rebirth/gate.svg"
                                            alt={`${this.state.turtle.name} turtle`}
                                            width="460px"
                                        />
                                    )}

                                    <RebirthPreloader />

                                    {this.state.canBeClaimed && (
                                        <img
                                            className="duck-page__image"
                                            style={{ backgroundColor: '#363B46' }}
                                            src="/static/img/rebirth/gate_stoppped.svg"
                                            alt={`${this.state.turtle.name} turtle`}
                                            width="460px"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="col rebirth-right-col">
                                <div className="rebirth-right-col__inner">
                                    <div className="duck-page__info-col">
                                        <div className="duck-page__info-col-container">
                                            <div className="main-info pt-5 mb-5" style={{ paddingRight: 0 }}>
                                                <div className="main-info__header mt-5 mb-5">
                                                    <h2 className="main-info__title text-center mt-5 mb-5">
                                                        {!this.state.canBeClaimed && (
                                                            <Trans i18nKey="rebirth.started" className="mt-5" />
                                                        )}
                                                        {this.state.canBeClaimed && (
                                                            <Trans i18nKey="rebirth.finished" className="mt-5" />
                                                        )}
                                                    </h2>
                                                </div>
                                                {!this.state.canBeClaimed && (
                                                    <h1 className="mt-5 text-center" style={{ fontSize: '5rem' }}>
                                                        ~{Math.floor(this.state.secondsRemaining / 60)}:
                                                        {String(this.state.secondsRemaining % 60).padStart(2, '0')}
                                                    </h1>
                                                )}

                                                {this.state.canBeClaimed && !this.state.claimedResult && (
                                                    <div className="text-center">
                                                        <Trans i18nKey="rebirth.claim_the_result" className="mt-5" />
                                                    </div>
                                                )}

                                                {this.state.canBeClaimed && !this.state.claimedResult && (
                                                    <div className="price-card__button-container mt-4">
                                                        <Button
                                                            className="price-card__button mt-5"
                                                            onClick={this.finishRebirth}
                                                        >
                                                            <Trans i18nKey="rebirth.claim_btn_text" />
                                                        </Button>
                                                    </div>
                                                )}
                                                {this.state.hasItemDouble &&
                                                    this.state.canBeClaimed &&
                                                    !this.state.claimedResult && (
                                                        <div className="price-card__button-container mt-4">
                                                            <Button
                                                                className="price-card__button mt-5"
                                                                onClick={this.finishRebirthGiftDouble}
                                                            >
                                                                <Trans i18nKey="rebirth.claim_double_btn_text" />
                                                            </Button>
                                                        </div>
                                                    )}
                                                {this.state.hasItemDouble && this.state.canBeClaimed && (
                                                    <div className="mt-5 text-center btn-double-txt">
                                                        <Trans i18nKey="rebirth.item_double_text" />
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </ContentWrapper>
                )}
            </div>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(RebirthTurtlePage));
