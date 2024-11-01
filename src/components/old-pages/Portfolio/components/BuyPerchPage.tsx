/* eslint-disable */
import { FC, MouseEventHandler } from 'react';
import { Trans } from 'react-i18next';
import { Alert, Button } from 'reactstrap';

import { DUCK_COLORS } from '$shared/constants';

import ContentWrapper from '$/components/layout/ContentWrapper';
import { ICommonPageProps } from '$/components/old-pages/common.types';
import { getPerchUrl } from '$/utils/cards';

import { PerchColor, Tabs } from '../misc';
import DuckV2 from '$/components/Cards/DuckV2';

interface IProps extends ICommonPageProps {
    selectedPerchColor: string;
    setSelectedPerchColor: Function;
    items: { [index: number]: any[] };
    disableBuyBtn: boolean;
    toggleBuyPerch: MouseEventHandler;
    buyPerch?: MouseEventHandler;
    isFreePerch?: boolean;
}

export const BuyPerchPage: FC<IProps> = (props: IProps) => (
    <ContentWrapper noRightMargin>
        <div className="duck-page__row">
            <div className="duck-page__card-col">
                <img
                    className="duck-page__image"
                    style={{ backgroundColor: `#${DUCK_COLORS[props.selectedPerchColor]}` }}
                    src={getPerchUrl(props.selectedPerchColor)}
                    alt="Perch preview"
                />
            </div>
            <div className="duck-page__info-col">
                <div className="duck-page__info-col-container">
                    <div className="main-info">
                        <div className="main-info__header">
                            <h2 className="main-info__title">
                                {props.isFreePerch ? (
                                    'Claim your free perch!'
                                ) : (
                                    <Trans i18nKey="portfolio.buy_perch.title" />
                                )}
                            </h2>
                        </div>
                        {props.isFreePerch && (
                            <Alert color="success">
                                Congratulations! You`ve won a free perch from swop.fi burning event! Choose needed color
                                and claim it
                            </Alert>
                        )}
                        <div className="main-info__address">
                            <Trans i18nKey="portfolio.buy_perch.description" />
                        </div>

                        <div className="main-info__color-selector-wrapper">
                            <p className="main-info__color-selector-text">
                                <Trans i18nKey="portfolio.buy_perch.select_color" />:
                            </p>

                            <div
                                role="button"
                                tabIndex={-1}
                                className={`main-info__color-selector yellow ${
                                    props.selectedPerchColor === PerchColor.Y ? 'active' : ''
                                }`}
                                onClick={() => props.setSelectedPerchColor(PerchColor.Y)}
                            />

                            <div
                                role="button"
                                tabIndex={-1}
                                className={`main-info__color-selector green ${
                                    props.selectedPerchColor === PerchColor.G ? 'active' : ''
                                }`}
                                onClick={() => props.setSelectedPerchColor(PerchColor.G)}
                            />

                            <div
                                role="button"
                                tabIndex={-1}
                                className={`main-info__color-selector red ${
                                    props.selectedPerchColor === PerchColor.R ? 'active' : ''
                                }`}
                                onClick={() => props.setSelectedPerchColor(PerchColor.R)}
                            />

                            <div
                                role="button"
                                tabIndex={-1}
                                className={`main-info__color-selector blue ${
                                    props.selectedPerchColor === PerchColor.B ? 'active' : ''
                                }`}
                                onClick={() => props.setSelectedPerchColor(PerchColor.B)}
                            />
                        </div>

                        <Alert color="info text-center">
                            <Trans i18nKey="portfolio.buy_perch.color_warning" />
                        </Alert>

                        <div className="separator pt-2" />
                        <div className="send-block pt-0">
                            <div className="send-block__fee-label">
                                <Trans i18nKey="portfolio.buy_perch.price" />
                            </div>
                            <div className="send-block__fee-value">{props.isFreePerch ? 0 : 1.0} EGG</div>

                            <div className="send-block__fee-label">
                                <Trans i18nKey="portfolio.buy_perch.your_balance" />
                            </div>
                            <div className="send-block__fee-value">{props.auth.eggsBalance} EGG</div>

                            <div className="send-block__fee-label">
                                <Trans i18nKey="common.transaction_fee" />
                            </div>
                            <div className="send-block__fee-value">0.005 WAVES</div>
                        </div>

                        <div className="separator pt-2" />

                        <div className="ducks-for-perch-review-container">
                            <div className="send-block__fee-label">
                                <Trans i18nKey="portfolio.buy_perch.preview_ducks" />
                            </div>

                            <div className="ducks-for-perch-review-container__card-columns">
                                {props.items[Tabs.AllDucks]
                                    .filter((duck) => {
                                        const generation = duck.name.split('-')[2][0];
                                        const color = duck.name.split('-')[2][1];
                                        return (
                                            duck.onSale !== true &&
                                            duck.onFarming !== true &&
                                            (color === props.selectedPerchColor || generation === 'J')
                                        );
                                    })
                                    .sort((a, b) => (a.rarity > b.rarity ? -1 : 1))
                                    .map((duck) => (
                                        <DuckV2 withoutLink key={duck.assetId} params={duck} />
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="footer-panel">
                <div className="price-card">
                    <div className="price-card__button-container">
                        <Button
                            disabled={props.disableBuyBtn}
                            className="price-card__button price-card__button-gray"
                            onClick={props.toggleBuyPerch}
                        >
                            <Trans i18nKey="common.cancel" />
                        </Button>
                    </div>

                    <div className="price-card__button-container">
                        <Button disabled={props.disableBuyBtn} className="price-card__button" onClick={props.buyPerch}>
                            {props.isFreePerch ? 'Claim' : <Trans i18nKey="portfolio.buy_perch.buy_btn" />}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </ContentWrapper>
);
