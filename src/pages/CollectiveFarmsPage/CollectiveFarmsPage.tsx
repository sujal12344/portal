import React, { ComponentType } from 'react';
import { Trans, withTranslation } from 'react-i18next';
import { connect } from 'react-redux';
import { Redirect } from 'react-router-dom';
import { Alert, CardColumns } from 'reactstrap';
import { bindActionCreators } from 'redux';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { waitForTx } from '@waves/waves-transactions';

import { COMMUNITY_LINK } from '$shared/constants';
import { CollectiveFarmsLinks } from '$shared/utils/links';

import { NODE_URL } from '$/constants';
import ROUTES from '$/constants/routes';
import collectiveFarmService from '$/services/api/collective-farm';
import ducksService from '$/services/api/ducks';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authService } from '$/services/authentication';
import { showErrorMessage, shuffle } from '$/services/utils';
import * as actions from '$/store/actions/actions';

import ContentWrapper from '../../components/layout/ContentWrapper';
import BuyWithCryptoProvider from '../Pool/provider';
import CollectiveFarmAux from './CollectiveFarmsAux';
import './CollectiveFarmsPage.scss';
import type { ICollectiveFarmsPageProps, ICollectiveFarmsPageState } from './types';
// import CollectiveFarmCard from './components/CollectiveFarmCard';

const SwalWithReact = withReactContent(Swal);

class CollectiveFarmsPage extends React.Component<ICollectiveFarmsPageProps, ICollectiveFarmsPageState> {
    state: ICollectiveFarmsPageState = {
        collectiveFarms: [],
        loaded: false,
        returnUrlPath: null,
        amountToInvest: 0,
        errorInAmount: null,
    };

    async componentDidMount() {
        await this.updatePageData();
    }

    setAmountToInvest = (amount: string): { valid: boolean; value: number; error: string } => {
        const amountFloat = parseFloat(amount.replace(',', '.'));
        if (Number.isNaN(amountFloat)) {
            return { valid: false, value: 0, error: `Amount should be a valid number, min. 0.01` };
        }
        const amountInt = Math.trunc(amountFloat * 1e8);
        if (amountInt < 1e6) {
            return {
                valid: false,
                value: 0,
                error: `Minimum amount to invest in collective farms is 0.01 $EGG`,
            };
        }

        this.setState({
            amountToInvest: amountInt,
        });
        return { valid: true, value: amountInt, error: '' };
    };

    investEggInCollectiveFarm = (address: string) => {
        if (this.props.auth && this.props.auth.address) {
            const collectiveFarm = this.state.collectiveFarms.find((farm) => farm.contract === address);
            let farmName = '';
            if (collectiveFarm) {
                farmName = collectiveFarm.title;
            }

            SwalWithReact.fire({
                title: this.props.t(`collective_farms.invest_in`, { farmName }),
                html: (
                    <div>
                        <label htmlFor="#investment-amount" className="mb-2">
                            {this.props.t(`collective_farms.invest_modal_text`)}
                        </label>
                        {this.state.errorInAmount && <Alert>{this.state.errorInAmount}</Alert>}
                    </div>
                ),
                input: 'number',
                inputAttributes: {
                    autocapitalize: 'off',
                    placeholder: this.props.t(`collective_farms.invest_modal_placeholder`),
                    step: '0.01',
                },
                showCloseButton: true,
                confirmButtonText: this.props.t(`collective_farms.invest`),
                showLoaderOnConfirm: true,
                customClass: {
                    container: 'swal-modal-footer-blue-center',
                    popup: 'pl-2 pr-2 pt-2 pb-4',
                },
                preConfirm: (amount) => {
                    const result = this.setAmountToInvest(amount);
                    // debugger;
                    if (result.valid) {
                        return {
                            isConfirmed: true,
                        };
                    }
                    Swal.showValidationMessage(result.error || 'Unknown error');
                },
            }).then(async (res) => {
                if (res && res.isConfirmed) {
                    authService
                        .investEggInCollectiveFarm(this.props.auth.type, address, this.state.amountToInvest)
                        .then(async (res) => {
                            if (typeof res === 'string') {
                                try {
                                    // eslint-disable-next-line no-param-reassign
                                    res = JSON.parse(res);
                                } catch (e) {
                                    console.error(e);
                                }
                            }
                            await waitForTx(res.id, { apiBase: NODE_URL });
                            Swal.fire({
                                title: this.props.t(`collective_farms.invested_title`),
                                text: this.props.t(`collective_farms.invested_text`, {
                                    farmName,
                                    amount: (this.state.amountToInvest / 1e8).toFixed(8),
                                }),
                                icon: 'success',
                                customClass: {
                                    container: 'swal-modal-footer-blue-center',
                                    popup: 'pl-2 pr-2 pt-2 pb-4',
                                },
                            });
                        })
                        .catch((e) => {
                            showErrorMessage(this.props.t, e.message.toString(), e);
                        });
                }
            });
        } else {
            this.setState({
                returnUrlPath: `/login?returnUrl=${encodeURIComponent(`/collective-farms?invest=`)}${address}`,
            });
        }
    };

    updateCallback = (loaded: boolean, collectiveFarms) => {
        this.setState(
            {
                loaded,
                collectiveFarms,
            },
            () => {
                const qs = new URLSearchParams(window.location.search.slice(1));
                const investTo = qs.get('invest');
                if (investTo) {
                    this.investEggInCollectiveFarm(investTo);
                }
            },
        );
    };

    updatePageData = async () => {
        try {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let collectiveFarms: any[] = await collectiveFarmService.getActiveCollectiveFarms();
            const rewardsByCollectiveFarmMap = new Map<string, number>();
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const paymentsByCollectiveFarms = new Map<string, any[]>();
            const balancesMap = new Map<string, number>();
            if (this.props.auth.address) {
                const collectiveFarmRewards = await collectiveFarmService.getCollectiveFarmRewards(
                    this.props.auth.address,
                );
                const payments = await collectiveFarmService.getCollectiveFarmRewards(this.props.auth.address);

                collectiveFarmRewards.forEach((item) => {
                    rewardsByCollectiveFarmMap.set(item.meta.collectiveFarm, item.totalEarned);
                });
                const balances = await pricesAndBalanceService.getAssetBalances(this.props.auth.address);
                balances.forEach((asset) => {
                    balancesMap.set(asset.assetId, asset.balance);
                });
                payments.forEach((payment) => {
                    const currentValue = paymentsByCollectiveFarms.get(payment.collectiveFarm) || [];
                    paymentsByCollectiveFarms.set(payment.collectiveFarm, currentValue.concat([payment]));
                });
            }

            collectiveFarms = shuffle(
                collectiveFarms.map((farm) => {
                    const userBalance = balancesMap.get(farm.shareAssetId) || 0;
                    if (this.props.auth.address) {
                        // eslint-disable-next-line no-param-reassign
                        farm.user = {
                            shareTokens: userBalance,
                            totalEarned: rewardsByCollectiveFarmMap.get(farm.contract) || '',
                            sharePercentage: ((userBalance / farm.totalLiquidity) * 100).toFixed(3),
                        };
                        // eslint-disable-next-line no-param-reassign
                        farm.payments = paymentsByCollectiveFarms.get(farm.contract);
                    }
                    // eslint-disable-next-line no-param-reassign
                    farm.ducks = {
                        capitalization: '...',
                        eggProduction: '...',
                        apy: '...',
                        numberOfDucks: '...',
                        eggBalance: '...',
                        wavesBalance: '...',
                    };
                    return farm;
                }),
            );

            this.setState(
                {
                    loaded: true,
                    collectiveFarms,
                },
                () => {
                    const qs = new URLSearchParams(window.location.search.slice(1));
                    const investTo = qs.get('invest');
                    if (investTo) {
                        this.investEggInCollectiveFarm(investTo);
                    }
                },
            );

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const updatedCollectiveFarms: any = [];
            for (const farm of collectiveFarms) {
                // eslint-disable-next-line no-await-in-loop
                const ducks = await ducksService.fetchUserDuckOnFarming(farm.contract);
                const eggProduction = ducks.reduce((acc, duck) => acc + parseFloat(duck.eggProduction ?? '0'), 0);
                farm.ducks = {
                    numberOfDucks: ducks.length,
                    eggProduction: eggProduction.toFixed(2),
                    apy: (((eggProduction * 12) / (farm.totalLiquidity / 1e8)) * 100).toFixed(0),
                };
                updatedCollectiveFarms.push(farm);
            }
            this.setState({
                collectiveFarms: updatedCollectiveFarms,
            });
        } catch (e) {
            console.error(`Cannot load data: `, e);
        }
    };

    render() {
        // const confirmHatchingModalOptions = this.getConfirmHatchingModalOptions()
        return (
            <ContentWrapper>
                {this.state.returnUrlPath && <Redirect to={this.state.returnUrlPath} />}
                <div className="collective-farms">
                    <div className="content-heading row collective-farms__header">
                        <div className="col-12 text-right">
                            <a
                                className="content-heading-guide linkToIncome"
                                rel="noreferrer noopener"
                                target="_blank"
                                href={CollectiveFarmsLinks.HowGetIncome}
                            >
                                <Trans i18nKey="guide.income_text" />
                            </a>
                        </div>
                        <div className="col-12 col-sm-6">
                            <small>
                                <Trans i18nKey="collective_farms.description" />
                            </small>
                        </div>
                        <div className="col-12 col-md-4 col-sm-6 pt-4 pb-4 mt-4 no-eggs-tip text-center cfpage-item-event">
                            <Trans i18nKey="collective_farms.no_eggs_tip" />
                            <div className="card-footer">
                                <a href={ROUTES.POOL} type="button" className="card__button mb-2 btn btn-secondary">
                                    <Trans i18nKey="collective_farms.buy_egg_in_pool" />
                                </a>

                                <div className="card-actions__button-container ml-0 mr-0">
                                    <a
                                        href={COMMUNITY_LINK}
                                        target="_blank"
                                        className="card__button card__button-gray mr-2 link-unstyled text-white btn-rounds cfpage-button-event"
                                        rel="noreferrer"
                                    >
                                        <Trans i18nKey="collective_farms.rounds" />
                                    </a>

                                    <a
                                        href="https://swop.fi/exchange/3PEeJQRJT4v4XvSUBPmxhdWKz439nae7KtQ?from=WAVES&to=C1iWsKGqLwjHUndiQ7iXpdmPum9PeCDFfyXBdJJosDRS"
                                        type="button"
                                        className="card__button card__button-gray mr-0 link-unstyled text-white btn-swop cfpage-button-event"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        Swop.fi
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    {this.state.loaded === false && (
                        <CardColumns className="three-cards xl-four-cards xl-four-cards" style={{ minHeight: '500px' }}>
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                            <div className="card mb-4 skeleton-block" />
                        </CardColumns>
                    )}
                    <BuyWithCryptoProvider>
                        <CollectiveFarmAux
                            loaded={this.state.loaded}
                            collectiveFarms={this.state.collectiveFarms}
                            auth={this.props.auth}
                            errorInAmount={this.state.errorInAmount}
                            setReturnUrlPath={this.setState}
                            setAmountToInvest={this.setAmountToInvest}
                            setUpdatePageData={this.updateCallback}
                        />
                    </BuyWithCryptoProvider>
                </div>
            </ContentWrapper>
        );
    }
}

const mapStateToProps = (state) => ({ settings: state.settings, auth: state.auth });
// @ts-expect-error auto-switched from ts-ignore
const mapDispatchToProps = (dispatch) => ({ actions: bindActionCreators(actions, dispatch) });

export default withTranslation('translations')(
    connect(mapStateToProps, mapDispatchToProps)(CollectiveFarmsPage) as ComponentType,
);
