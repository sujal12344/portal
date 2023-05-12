import React, { Component } from 'react';
import { Redirect } from 'react-router-dom';
import { withTranslation, Trans } from 'react-i18next';
import { bindActionCreators } from 'redux';
import { Button } from 'reactstrap';
import { connect } from 'react-redux';

import swal from '@sweetalert/with-react';

import { DuckColorNames, DUCK_COLORS } from '$shared/constants';

import oracleService from '$/services/api/oracle';
import getUrl from '$/utils/getUrl';
import { getPerchUrl } from '$/utils/cards';
import * as actions from '$/store/actions/actions';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { authService } from '$/services/authentication';
import ducksService from '$/services/api/ducks';
import helperService from '$/services/api/helper';
import rebirthService from '$/services/api/rebirth';
import transactionService from '$/services/api/transaction';
import { ROUTES } from '$/constants';
import { EDuckTabs } from '$/types/duck';
import Preloader from '$/components/common/Preloader';
import ContentWrapper from '$/components/layout/ContentWrapper';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import OpenSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';

import Reborn from './Reborn';
import RebirthPreloader from './RebirthPreloader';

import './Rebirth.scss';

class RebirthPage extends Component {
    state = {
        loaded: false,
        duck: null,
        hideDuck: false,
        redirectToDuck: false,
        secondsRemaining: 180,
        canBeClaimed: false,
        rebirth: null,
        claimedResult: false,
    };

    async componentDidMount() {
        if (!this.props.auth || !this.props.auth.address) {
            this.setState({
                redirectToDuck: true,
                loaded: true,
            });
            return;
        }
        const { nftId } = this.props.match.params;
        const nftDetails = await ducksService.getOneDuckDetails(nftId);
        const rebirth = await rebirthService.getRebirthByAssetOnAddress(this.props.auth.address, nftId);

        if (!rebirth || rebirth.status === 'finish') {
            this.setState({
                redirectToDuck: true,
                loaded: true,
            });
            return;
        }

        const lastBlock = await helperService.getBlockchainLastBlockHeader();
        const canBeClaimed = lastBlock.height >= rebirth.finishBlock;

        this.setState(
            {
                duck: nftDetails,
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
                        hideDuck: true,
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
                authService.finishRebirth,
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

            const rebirth = await rebirthService.getRebirthByAssetOnAddress(
                this.props.auth.address,
                this.state.duck.assetId,
            );
            let swalTitle;
            let description;
            let prizeName;
            let prizeImg;
            let prizeGenotype;
            let prizeBgColor;

            switch (rebirth?.win) {
                case 'duckling': {
                    swalTitle = this.props.t('rebirth.congratulations');
                    description = <Trans i18nKey="rebirth.congratulations_text" />;
                    prizeName = <Trans i18nKey="rebirth.duckling" />;
                    prizeImg = '/ducks/duckling.svg';
                    break;
                }
                case 'gone': {
                    swalTitle = this.props.t('rebirth.sorry');
                    description = '';
                    prizeName = <Trans i18nKey="rebirth.sorry_text" />;
                    prizeImg = '';
                    break;
                }
                case 'phoenix':
                case 'incubator': {
                    const newDuckId = rebirth?.result;
                    const oneDuckDetails = await ducksService.getOneDuckDetails(newDuckId);
                    const { color, duckDetails } = ducksService.getDuckParametersFromGenotype(oneDuckDetails.name);
                    swalTitle = this.props.t('rebirth.congratulations');
                    description = <Trans i18nKey="rebirth.congratulations_text" />;
                    prizeName = (
                        <Trans
                            i18nKey={`rebirth.${rebirth?.win}`}
                            values={{
                                duckName: duckDetails.name,
                            }}
                        />
                    );
                    prizeImg = duckDetails.image;
                    prizeGenotype = oneDuckDetails.name;
                    prizeBgColor = `#${DUCK_COLORS[color]}`;
                    break;
                }
                // perches
                default: {
                    if (rebirth && rebirth.win && rebirth.win.indexOf('perch') !== -1) {
                        const color = rebirth.win.split('_')[1];
                        description = <Trans i18nKey="rebirth.congratulations_text" />;
                        swalTitle = this.props.t('rebirth.congratulations');
                        prizeName = <Trans i18nKey="rebirth.perch" values={{ color: DuckColorNames[color] }} />;
                        prizeImg = getPerchUrl(color);
                        prizeBgColor = `#${DUCK_COLORS[color]}`;
                    }
                }
            }
            OpenSwalWrapper(SwalType.Simple, {
                content: (
                    <Reborn
                        title={swalTitle}
                        subText={description}
                        img={prizeImg}
                        imgBg={prizeBgColor}
                        duckName={prizeName}
                        genotype={prizeGenotype}
                    />
                ),
                buttons: {
                    cancel: {
                        text: this.props.t('rebirth.close'),
                        value: null,
                        visible: true,
                        className: '',
                        closeModal: true,
                    },
                },
                className: 'swal-modal-footer-blue-center',
            }).then(async (confirmed) => {
                if (confirmed) {
                    this.setState({
                        redirectToPortfolio: true,
                    });
                    swal.close();
                } else {
                    this.setState({
                        redirectToDuck: true,
                    });
                }
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(this.props.t, message, e));
        }
    };

    render() {
        if (this.state.redirectToDuck) {
            return <Redirect to={getUrl(ROUTES.DUCK, { nftId: this.props.match.params.nftId, tab: EDuckTabs.MAIN })} />;
        }

        if (this.state.redirectToPortfolio) {
            return <Redirect to={getUrl(ROUTES.FARM, { address: this.props.auth.address })} />;
        }

        if (!this.state.loaded || !this.state.duck) {
            return <Preloader isFullSize subText="duckpage.loading_data" textClass="mt-4" svgClass="mt-5" />;
        }

        const { duckDetails, color } = ducksService.getDuckParametersFromGenotype(this.state.duck.name);
        return (
            <div className="duck-page night-theme">
                {this.state.redirectToPortfolio && <Redirect to="/portfolio" />}
                {this.state.duck && (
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
                                        hidden={this.state.hideDuck || this.state.canBeClaimed}
                                        className="duck-page__image duck-reborn"
                                        style={{ backgroundColor: `#${DUCK_COLORS[color]}` }}
                                        src={duckDetails.image}
                                        alt={`${this.state.duck.name} duck`}
                                        width="460px"
                                    />

                                    {!this.state.canBeClaimed && (
                                        <img
                                            className="duck-page__image"
                                            style={{ backgroundColor: '#363B46', padding: '30px' }}
                                            src="/static/img/rebirth/gate.svg"
                                            alt={`${this.state.duck.name} duck`}
                                            width="460px"
                                        />
                                    )}

                                    <RebirthPreloader />

                                    {this.state.canBeClaimed && (
                                        <img
                                            className="duck-page__image"
                                            style={{ backgroundColor: '#363B46' }}
                                            src="/static/img/rebirth/gate_stoppped.svg"
                                            alt={`${this.state.duck.name} duck`}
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

export default withTranslation('translations')(connect(mapStateToProps, mapDispatchToProps)(RebirthPage));
