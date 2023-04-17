import React from 'react';
import { generatePath } from 'react-router';
import { Redirect } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';

import { DECIMAL } from '$shared/constants';

import ROUTES from '$/constants/routes';
import ContentWrapper from '$/components/layout/ContentWrapper';
import PageLoader from '$/components/common/PageLoader';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import transactionService from '$/services/api/transaction';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { useOldEggBalance, userEGGBalanceQueryKey, userOldEGGBalanceQueryKey } from '$/hooks/balances';

import './SwapPage.scss';

const SwapPage = (): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress, isAuth } = useAuth();
    const { data: oldEggs, isLoading } = useOldEggBalance();
    const invalidateQueryCache = useInvalidateQueryCache(
        userOldEGGBalanceQueryKey(userAddress),
        userEGGBalanceQueryKey(userAddress),
    );

    const startSwap = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.swapEgg,
                authType,
                oldEggs,
            );
            await waitForTransaction();
            await invalidateQueryCache();
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    if (isLoading || oldEggs == null) {
        return <PageLoader />;
    }

    return (
        <ContentWrapper>
            {oldEggs === 0 && <Redirect to={generatePath(ROUTES.FARM, { address: userAddress })} />}
            {!isAuth && <Redirect to={generatePath(ROUTES.LOGIN_WITH_RETURN, { returnUrl: ROUTES.SWAP_EGG })} />}
            <div className="swap__container">
                <div className="swap__container--title-block">
                    <div className="swap__container--title-block-title">
                        <Trans i18nKey="swap.heading_1" />
                    </div>
                    <div className="swap__container--title-block-title-desc swap__container-desc">
                        <Trans i18nKey="swap.text_1" />
                    </div>
                </div>

                <div className="swap__container--desc-block">
                    <div className="swap__container--desc-block-subtitle">
                        <Trans i18nKey="swap.subheading_2" />
                    </div>
                    <div className="swap__container-desc">
                        <Trans i18nKey="swap.text_2" />
                    </div>

                    <div className="swap__container--desc-block-subtitle">
                        <Trans i18nKey="swap.subheading_3" />
                    </div>
                    <div className="swap__container-desc">
                        <ol>
                            <li>
                                <Trans i18nKey="swap.text_3" />
                            </li>

                            <li>
                                <Trans i18nKey="swap.text_4" />
                            </li>

                            <li>
                                <Trans i18nKey="swap.text_5" />
                            </li>
                        </ol>
                    </div>
                    <div className="swap__container-desc">
                        <Trans i18nKey="swap.text_6" />{' '}
                        <a
                            href="https://medium.com/wavesprotocol/egg-will-be-born-again-on-september-15-96b47f07c0ef"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Trans i18nKey="swap.link_text" />
                        </a>
                    </div>

                    <div className="swap__container--desc-block-subtitle">
                        <Trans i18nKey="swap.subheading_4" />
                    </div>
                    <div className="swap__container-desc">
                        <Trans i18nKey="swap.text_7" />
                    </div>

                    <div className="swap__container--desc-block-buttons">
                        <button
                            type="button"
                            disabled={oldEggs === 0}
                            className="btn btn-info hatch-ducks-button start-hatch"
                            onClick={startSwap}
                        >
                            {oldEggs > 0 ? (
                                <Trans
                                    i18nKey="swap.swap_btn_text"
                                    values={{ eggBalance: oldEggs / DECIMAL.OLD_EGG }}
                                />
                            ) : (
                                <Trans i18nKey="swap.no_egg_btn_text" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="swap__container--line-block" />

                <div className="swap__container--image-block">
                    <img src="/ducks/recycle.svg" alt="recycle" />
                </div>
            </div>
        </ContentWrapper>
    );
};

export default SwapPage;
