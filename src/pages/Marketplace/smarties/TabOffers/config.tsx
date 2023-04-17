import type { History } from 'history';
import { generatePath } from 'react-router';
import { Trans } from 'react-i18next';

import type { ICachedMarketplaceAuction, ICachedMarketplaceDuck, IDuckStrategy } from '$shared/types';
import { WAVES_DECIMALS } from '$shared/constants';
import { urlString } from '$shared/utils';

import { formatCurrency } from '$/services/utils';
import getUrl from '$/utils/getUrl';
import { getPrice } from '$/utils/ducks';
import { ROUTES } from '$/constants';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';

import icoEgg from '../../img/egg.svg';
import CardFooterButton from '../../components/CardFooterButton';
import { EDealTypes, EStrategies } from '../../types';
import st from './TabOffers.module.scss';

interface IGetFooterConfig {
    isArtefact: boolean;
    item: {
        assetId: string;
        auction: ICachedMarketplaceAuction;
        auctionId: string;
        strategy?: IDuckStrategy;
    };
    address: string;
    dealType: string | undefined;
    eggPrice: number | undefined;
    history: History;
    strategy?: EStrategies;
    wavesPrice: number | undefined;
    handleInstantBuy: (params: {
        auctionId: auctionId;
        assetId: assetId;
        instantPrice: number;
        eggSell: boolean;
    }) => void;
}

const getEstBuybackText = (estBuyback) => (
    <Trans i18nKey="marketplace.card_button.buyback" values={{ value: estBuyback }} />
);

const getFarmingBottomText = ({
    assetPriceInUsd,
    estBuyback,
    farming,
    instantPriceDollarsText,
}: {
    assetPriceInUsd: number;
    estBuyback: number;
    farming: ICachedMarketplaceDuck['strategy']['farming'] | undefined;
    instantPriceDollarsText: string;
}) => {
    if (estBuyback) {
        return getEstBuybackText(estBuyback);
    }

    const { userHasCurrentColorPerch, price: farmingPrice = 0 } = farming || {};

    return userHasCurrentColorPerch ? instantPriceDollarsText : formatCurrency(farmingPrice * assetPriceInUsd);
};

const getFooterConfig = ({
    isArtefact,
    item,
    address,
    dealType,
    eggPrice = 0,
    history,
    strategy,
    wavesPrice = 0,
    handleInstantBuy,
}: IGetFooterConfig): TDuckCardFooter => {
    const {
        assetId,
        auction: { owner, eggSell, startPrice, instantPrice },
        auctionId,
        strategy: { farming, buyback, duckHunt, estReward, estBuyback = 0 } = {},
    } = item;

    const { userHasCurrentColorPerch, price: farmingPrice, priceWithPerch } = farming || {};

    const disabled = owner === address;
    const assetPriceInUsd = eggSell ? eggPrice : wavesPrice;
    const startPriceReal = startPrice / WAVES_DECIMALS;
    const instantPriceReal = instantPrice / WAVES_DECIMALS;

    const instantPriceText = getPrice(instantPrice, eggSell, 2, true) || '—';
    const instantPriceDollarsText = formatCurrency(instantPriceReal * assetPriceInUsd);

    if (dealType === EDealTypes.INSTANT) {
        const to = getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });

        switch (strategy) {
            case EStrategies.FARMING:
                return {
                    disabled,
                    className: st.btn,
                    text: (
                        <CardFooterButton leftText topText={<Trans i18nKey="marketplace.card_button.farming.title" />}>
                            <Trans i18nKey="marketplace.card_button.farming.value" values={{ value: buyback }} />
                        </CardFooterButton>
                    ),
                    secondButton: {
                        to,
                        text: (
                            <CardFooterButton
                                leftText
                                topText={
                                    userHasCurrentColorPerch ? (
                                        <p className={st.priceWithPerchContainer}>
                                            <Trans i18nKey="marketplace.card_button.farming.duck" />
                                            <span className={st.priceWithPerch}>
                                                {getPrice(priceWithPerch, eggSell, 2, true) || '—'}
                                            </span>
                                        </p>
                                    ) : (
                                        <Trans i18nKey="marketplace.card_button.farming.duck_with_perch" />
                                    )
                                }
                                bottomText={getFarmingBottomText({
                                    assetPriceInUsd,
                                    estBuyback,
                                    farming,
                                    instantPriceDollarsText,
                                })}
                            >
                                {userHasCurrentColorPerch
                                    ? instantPriceText
                                    : getPrice(farmingPrice, eggSell, 2, true) || '—'}
                            </CardFooterButton>
                        ),
                    },
                };
            case EStrategies.DUCK_WARS:
                return {
                    disabled,
                    className: st.btn,
                    text: (
                        <CardFooterButton leftText topText={<Trans i18nKey="marketplace.card_button.est_reward" />}>
                            {`${estReward?.toFixed(2)} CF`}
                        </CardFooterButton>
                    ),
                    secondButton: {
                        to,
                        text: (
                            <CardFooterButton
                                leftText
                                topText={<Trans i18nKey="marketplace.price" />}
                                bottomText={estBuyback ? getEstBuybackText(estBuyback) : instantPriceDollarsText}
                            >
                                {instantPriceText}
                            </CardFooterButton>
                        ),
                    },
                };
            case EStrategies.METARACE:
                return {
                    disabled,
                    className: st.btn,
                    text: (
                        <CardFooterButton leftText topText={<Trans i18nKey="marketplace.card_button.earning_token" />}>
                            $RACE
                        </CardFooterButton>
                    ),
                    secondButton: {
                        to,
                        text: (
                            <CardFooterButton
                                leftText
                                topText={<Trans i18nKey="marketplace.price" />}
                                bottomText={instantPriceDollarsText}
                            >
                                {instantPriceText}
                            </CardFooterButton>
                        ),
                    },
                };
            case EStrategies.DUCK_HUNT:
                return {
                    disabled,
                    className: st.btn,
                    text: (
                        <CardFooterButton
                            leftText
                            topTextClassName={st.duckHuntTopText}
                            topText={
                                <>
                                    <img src={icoEgg} alt="" className={st.duckHuntEgg} />

                                    <span className={st.duckHuntTotal}>
                                        <Trans i18nKey="marketplace.card_button.duck_hunt.total" />
                                    </span>
                                </>
                            }
                        >
                            {duckHunt?.total}
                        </CardFooterButton>
                    ),
                    secondButton: {
                        to,
                        text: (
                            <CardFooterButton
                                leftText
                                topText={<Trans i18nKey="marketplace.card_button.duck_hunt.duck_with_glasses" />}
                                bottomText={estBuyback ? getEstBuybackText(estBuyback) : instantPriceDollarsText}
                            >
                                {instantPriceText}
                            </CardFooterButton>
                        ),
                    },
                };
            default:
                return {
                    disabled,
                    text: <CardFooterButton bottomText={instantPriceDollarsText}>{instantPriceText}</CardFooterButton>,
                    onClick: () => handleInstantBuy({ auctionId, assetId, instantPrice, eggSell }),
                };
        }
    }

    return {
        disabled,
        buttonClassName: st.leftText,
        text: (
            <CardFooterButton
                leftText
                topText={<Trans i18nKey="marketplace.initial_price" />}
                bottomText={formatCurrency(startPriceReal * assetPriceInUsd)}
            >
                {getPrice(startPrice, eggSell, 2, true) || '—'}
            </CardFooterButton>
        ),
        onClick: () =>
            history.push(
                isArtefact
                    ? urlString(generatePath(ROUTES.ITEM, { nftId: assetId }), { placeBid: true })
                    : getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN }),
            ),

        secondButton: {
            text: (
                <CardFooterButton
                    leftText
                    topText={<Trans i18nKey="marketplace.buyout_price" />}
                    bottomText={instantPriceDollarsText}
                >
                    {instantPriceText}
                </CardFooterButton>
            ),
            onClick: () => handleInstantBuy({ auctionId, assetId, instantPrice, eggSell }),
        },
    };
};

export default getFooterConfig;
