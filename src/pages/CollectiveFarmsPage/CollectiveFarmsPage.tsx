import { useState, useEffect, useCallback } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Alert, CardColumns } from 'reactstrap';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

import { COMMUNITY_LINK } from '$shared/constants';
import { CollectiveFarmsLinks } from '$shared/utils/links';

import ROUTES from '$/constants/routes';
import ducksService from '$/services/api/ducks';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { authService } from '$/services/authentication';
import { showErrorMessage, shuffle } from '$/services/utils';

import ContentWrapper from '../../components/layout/ContentWrapper';
import BuyWithCryptoProvider from '../Pool/provider';
import CollectiveFarmAux from './CollectiveFarmsAux';
import './CollectiveFarmsPage.scss';
import { ICollectiveFarmReward, ICollectiveFarms } from '$shared/types';
import useAuth from '$/hooks/useAuth';
import useCollectiveFarmList from '$/hooks/farms/useCollectiveFarmList';
import useCollectiveFarmRewards from '$/hooks/farms/useCollectiveFarmRewards';
import transactionService from '$/services/api/transaction';

const SwalWithReact = withReactContent(Swal);

const CollectiveFarmsPage: React.FC = () => {
    const { t } = useTranslation('translations');
    const { userAddress, authType } = useAuth();
    const navigate = useNavigate();
    const { data: collectiveFarms = [] } = useCollectiveFarmList();
    const { data: cfRewards = [] } = useCollectiveFarmRewards();
    const [loaded, setLoaded] = useState(false);
    const [cfFarms, setCFFarms] = useState<ICollectiveFarms[]>([]);
    const [returnUrlPath, setReturnUrlPath] = useState<string | null>(null);
    const [amountToInvest, setAmountToInvestState] = useState(0);
    const [errorInAmount, setErrorInAmount] = useState<string | null>(null);

    const setAmountToInvest = useCallback(
        (amount: string) => {
            const amountFloat = parseFloat(amount.replace(',', '.'));
            if (Number.isNaN(amountFloat)) {
                return { valid: false, value: 0, error: t('collective_farms.error_invalid_number') };
            }
            const amountInt = Math.trunc(amountFloat * 1e8);
            if (amountInt < 1e6) {
                return { valid: false, value: 0, error: t('collective_farms.error_minimum', { min: '0.01' }) };
            }
            setAmountToInvestState(amountInt);
            setErrorInAmount(null);
            return { valid: true, value: amountInt, error: '' };
        },
        [t],
    );

    const investEggInCollectiveFarm = useCallback(
        (address: string) => {
            if (userAddress) {
                const farm = collectiveFarms?.find((f) => f.contract === address);
                const farmName = farm ? farm.title : '';

                SwalWithReact.fire({
                    title: t('collective_farms.invest_in', { farmName }),
                    html: (
                        <div>
                            <label htmlFor="investment-amount" className="mb-2">
                                {t('collective_farms.invest_modal_text')}
                            </label>
                            {errorInAmount && <Alert>{errorInAmount}</Alert>}
                        </div>
                    ),
                    input: 'number',
                    inputAttributes: {
                        autocapitalize: 'off',
                        placeholder: t('collective_farms.invest_modal_placeholder'),
                        step: '0.01',
                    },
                    showCloseButton: true,
                    confirmButtonText: t('collective_farms.invest'),
                    showLoaderOnConfirm: true,
                    customClass: { container: 'swal-modal-footer-blue-center', popup: 'pl-2 pr-2 pt-2 pb-4' },
                    preConfirm: (amount: string) => {
                        const result = setAmountToInvest(amount);
                        if (result.valid) {
                            return { isConfirmed: true };
                        }
                        Swal.showValidationMessage(result.error || 'Unknown error');
                    },
                }).then(async (res) => {
                    if (res?.isConfirmed) {
                        try {
                            const { waitForTransaction } = await transactionService.invokeAuthService(
                                authService.investEggInCollectiveFarm,
                                authType,
                                address,
                                amountToInvest,
                            );

                            await waitForTransaction();
                            Swal.fire({
                                title: t('collective_farms.invested_title'),
                                text: t('collective_farms.invested_text', {
                                    farmName,
                                    amount: (amountToInvest / 1e8).toFixed(8),
                                }),
                                icon: 'success',
                                customClass: {
                                    container: 'swal-modal-footer-blue-center',
                                    popup: 'pl-2 pr-2 pt-2 pb-4',
                                },
                            });
                        } catch (e: unknown) {
                            if (e instanceof Error) {
                                showErrorMessage(t, e.message, e);
                            } else {
                                console.error('Unexpected error:', e);
                            }
                        }
                    }
                });
            } else {
                setReturnUrlPath(`/login?returnUrl=${encodeURIComponent(`/collective-farms?invest=`)}${address}`);
            }
        },
        [userAddress, authType, collectiveFarms, t, errorInAmount, setAmountToInvest, amountToInvest],
    );

    const handleInvestParam = useCallback(() => {
        const qs = new URLSearchParams(window.location.search);
        const investTo = qs.get('invest');
        if (investTo) investEggInCollectiveFarm(investTo);
    }, [investEggInCollectiveFarm]);

    const updatePageData = useCallback(async () => {
        try {
            const rewardsMap = new Map<string, number>();
            const paymentsMap = new Map<string, ICollectiveFarmReward[]>();
            const balancesMap = new Map<string, number>();
            if (userAddress && cfRewards && collectiveFarms) {
                cfRewards?.forEach((item) => {
                    rewardsMap.set(item.meta.collectiveFarm, item.totalEarned);

                    const arr = paymentsMap.get(item.meta.collectiveFarm) || [];
                    paymentsMap.set(item.meta.collectiveFarm, arr.concat([item]));
                });
                const balances = await pricesAndBalanceService.getAssetBalances(userAddress);
                balances.forEach((a) => balancesMap.set(a.assetId, a.balance));
            }

            const farms = shuffle(
                collectiveFarms.map((f) => {
                    const userBalance = balancesMap.get(f.shareAssetId) || 0;
                    if (userAddress) {
                        f.user = {
                            shareTokens: userBalance,
                            totalEarned: rewardsMap.get(f.contract) || '',
                            sharePercentage: ((userBalance / f.totalLiquidity) * 100).toFixed(3),
                        };
                        f.payments = paymentsMap.get(f.contract);
                    }
                    f.ducks = {
                        capitalization: '...',
                        eggProduction: '...',
                        apy: '...',
                        numberOfDucks: '...',
                        eggBalance: '...',
                        wavesBalance: '...',
                    };
                    return f;
                }),
            );

            setLoaded(true);
            setCFFarms(farms);
            handleInvestParam();

            const updated = await Promise.all(
                farms.map(async (f) => {
                    const ducks = await ducksService.fetchUserDuckOnFarming(f.contract);
                    const totalEggs = ducks.reduce((acc, d) => acc + parseFloat(d.eggProduction ?? '0'), 0);
                    f.ducks = {
                        numberOfDucks: ducks.length,
                        eggProduction: totalEggs.toFixed(2),
                        apy: (((totalEggs * 12) / (f.totalLiquidity / 1e8)) * 100).toFixed(0),
                    };
                    return f;
                }),
            );
            setCFFarms(updated);
        } catch (e) {
            console.error('Cannot load data: ', e);
        }
    }, [userAddress, collectiveFarms, handleInvestParam, cfRewards]);

    useEffect(() => {
        updatePageData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [collectiveFarms, cfRewards]);

    useEffect(() => {
        if (returnUrlPath) {
            navigate(returnUrlPath);
        }
    }, [returnUrlPath, navigate]);

    return (
        <ContentWrapper>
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
                            <a href={ROUTES.POOL} className="card__button mb-2 btn btn-secondary">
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
                                    href="https://swop.fi/exchange/3PEeJQRJT4v4XvSUBPmxhdWKz439nae7KtQ?from=WAVES&to=59muEkmqg3qLUkrwSD7L7ZYhVuoDuqkeono4FvDFHv84"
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
                {!loaded && (
                    <CardColumns className="three-cards xl-four-cards xl-four-cards" style={{ minHeight: '500px' }}>
                        <div className="card mb-4 skeleton-block" />
                        <div className="card mb-4 skeleton-block" />
                        <div className="card mb-4 skeleton-block" />
                        <div className="card mb-4 skeleton-block" />
                    </CardColumns>
                )}
                <BuyWithCryptoProvider>
                    <CollectiveFarmAux
                        loaded={loaded}
                        collectiveFarms={cfFarms}
                        errorInAmount={errorInAmount}
                        setReturnUrlPath={setReturnUrlPath}
                        setUpdatePageData={(l, farms) => {
                            setLoaded(l);
                            setCFFarms(farms);
                            handleInvestParam();
                        }}
                    />
                </BuyWithCryptoProvider>
            </div>
        </ContentWrapper>
    );
};

export default CollectiveFarmsPage;
