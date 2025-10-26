import type { History } from 'history';
import { Trans } from 'react-i18next';
import { generatePath } from 'react-router';

import { WAVES_DECIMALS } from '$shared/constants';
import type { IDuckStrategy } from '$shared/types';
import { urlString } from '$shared/utils';
import { IMarketPlaceAuctionV2 } from '$shared/types/marketplaces';
import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { formatCurrency } from '$/services/utils';
import { EDuckTabs, TDuckCardFooter } from '$/types/duck';
import { getPrice } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import CardFooterButton from '../../components/CardFooterButton';
import icoEgg from '../../img/egg.svg';
import { EDealTypes, EStrategies } from '../../types';
import st from './TabOffers.module.scss';
import cn from 'classnames';

interface IGetFooterConfig {
    isArtefact: boolean;
    owner: string;
    item: {
        assetId: string;
        auction: IMarketPlaceAuctionV2;
        strategy?: IDuckStrategy;
    };
    address: string;
    dealType: string | undefined;
    eggPrice: number | undefined;
    history: History;
    strategy?: EStrategies;
    wavesPrice: number | undefined;
    animalType?: AnimalType;
    handleInstantBuy: (params: {
        eggSell: boolean;
        auctionId: auctionId;
        assetId: assetId;
        instantPrice: number;
        animalType?: AnimalType;
    }) => void;
}

const getEstpaybackText = (estpayback) => (
    <Trans i18nKey="card_button.payback" ns="MarketplacePage" values={{ value: estpayback }} />
);

const getFooterConfig = ({
    isArtefact,
    item,
    owner,
    address,
    dealType,
    eggPrice = 0,
    history,
    strategy,
    wavesPrice = 0,
    animalType,
    handleInstantBuy,
}: IGetFooterConfig): TDuckCardFooter => {
    const {
        assetId,
        auction: { currency, startPrice, instantPrice, auctionId },
        strategy: { farming, payback, duckHunt, estReward, estpayback = 0 } = {},
    } = item;

    const { userHasCurrentColorPerch, priceWithPerch } = farming || {};
    const { userHasAvailableGlasses } = duckHunt || {};
    const eggSell = currency !== 'WAVES';
    const disabled = owner === address;
    const assetPriceInUsd = eggSell ? eggPrice : wavesPrice;
    const startPriceReal = startPrice / WAVES_DECIMALS;
    const instantPriceReal = instantPrice / WAVES_DECIMALS;
    const instantPriceText = getPrice(instantPrice, eggSell, 2, true) || '—';
    const instantPriceDollarsText = formatCurrency(instantPriceReal * assetPriceInUsd);
    const isWhiteText = animalType === AnimalType.EAGLES || animalType === AnimalType.MUTANTS;

    if (dealType === EDealTypes.INSTANT) {
        const to = getUrl(ROUTES.DUCK, { nftId: assetId, tab: EDuckTabs.MAIN });
        switch (strategy) {
            case EStrategies.FARMING:
                return {
                    disabled,
                    className: st.btn,
                    text: (
                        <CardFooterButton
                            leftText
                            topText={<Trans i18nKey="card_button.farming.title" ns="MarketplacePage" />}
                        >
                            <Trans
                                i18nKey="card_button.farming.value"
                                ns="MarketplacePage"
                                values={{ value: payback }}
                            />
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
                                            <Trans i18nKey="card_button.farming.duck" ns="MarketplacePage" />
                                            <span className={st.priceWithPerch}>
                                                {`${priceWithPerch?.toFixed(1)} ${item.auction.currency === 'WAVES' ? item.auction.currency : 'EGG'}` ||
                                                    '—'}
                                            </span>
                                        </p>
                                    ) : (
                                        <Trans i18nKey="card_button.farming.duck_with_perch" ns="MarketplacePage" />
                                    )
                                }
                                bottomText={
                                    <>
                                        <p>
                                            {getEstpaybackText(
                                                userHasCurrentColorPerch ? estpayback : farming?.paybackWithPerch,
                                            )}{' '}
                                        </p>
                                        <span>{instantPriceDollarsText}</span>
                                    </>
                                }
                            >
                                {userHasCurrentColorPerch
                                    ? instantPriceText
                                    : `${priceWithPerch?.toFixed(1)} ${item.auction.currency === 'WAVES' ? item.auction.currency : 'EGG'}` ||
                                      '—'}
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
                                        <Trans i18nKey="card_button.duck_hunt.total" ns="MarketplacePage" />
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
                                topText={
                                    userHasAvailableGlasses ? (
                                        <Trans i18nKey="card_button.farming.duck" ns="MarketplacePage" />
                                    ) : (
                                        <Trans i18nKey="card_button.duck_hunt.duck_with_glasses" ns="MarketplacePage" />
                                    )
                                }
                                bottomText={
                                    <>
                                        <p>
                                            {getEstpaybackText(
                                                userHasAvailableGlasses ? estpayback : duckHunt?.paybackWithGlasses,
                                            )}{' '}
                                        </p>
                                        <span>{instantPriceDollarsText}</span>
                                    </>
                                }
                            >
                                {instantPriceText}
                            </CardFooterButton>
                        ),
                    },
                };
            default:
                return {
                    disabled,
                    text: (
                        <CardFooterButton
                            bottomText={instantPriceDollarsText}
                            bottomTextClassName={cn({ [st.whiteText]: isWhiteText })}
                            titleClassName={cn({ [st.whiteText]: isWhiteText })}
                        >
                            {instantPriceText}
                        </CardFooterButton>
                    ),
                    onClick: () => handleInstantBuy({ auctionId, assetId, instantPrice, eggSell, animalType }),
                };
        }
    }

    return {
        disabled,
        buttonClassName: st.leftText,
        text: (
            <CardFooterButton
                leftText
                topText={<Trans i18nKey="initial_price" ns="MarketplacePage" />}
                topTextClassName={cn({ [st.whiteText]: isWhiteText })}
                bottomText={formatCurrency(startPriceReal * assetPriceInUsd)}
                bottomTextClassName={cn({ [st.whiteText]: isWhiteText })}
                titleClassName={cn({ [st.whiteText]: isWhiteText })}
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
                    topText={<Trans i18nKey="buyout_price" ns="MarketplacePage" />}
                    topTextClassName={cn({ [st.whiteText]: isWhiteText })}
                    bottomText={instantPriceDollarsText}
                    bottomTextClassName={cn({ [st.whiteText]: isWhiteText })}
                    titleClassName={cn({ [st.whiteText]: isWhiteText })}
                >
                    {instantPriceText}
                </CardFooterButton>
            ),
            onClick: () => handleInstantBuy({ auctionId, assetId, instantPrice, eggSell, animalType }),
        },
    };
};

export default getFooterConfig;
