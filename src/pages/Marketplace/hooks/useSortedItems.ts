import { IDuckStrategy, IMarketPlaceAuctionV2 } from '$shared/types/marketplaces';
import { isDevEnv } from '$shared/utils';

import { ascend, descend, sort } from '$/utils/functional';
import usePrice from '$/hooks/exchangers/usePrice';

import useSorts from './useSorts';
import { WAVES_DECIMALS } from '$shared/constants';
import { EGG_DECIMALS } from '$shared/constants';

type SomeAsset = {
    strategy?: IDuckStrategy;
    auction: IMarketPlaceAuctionV2;
};

type SomeDuck = SomeAsset & {
    rarity: number;
};

const sortCases: Record<string, (offer: SomeAsset | SomeDuck) => string | number | boolean> = {
    rarity: (asset) => ('rarity' in asset ? asset.rarity : 0),
    buyoutPrice: ({ auction }) => auction.instantPrice,
    initialPrice: ({ auction }) => auction.startPrice,
    highestBid: ({ auction }) => auction.highestBid,
    estBuyback: ({ strategy }) => strategy?.estBuyback || 0,
    estReward: ({ strategy }) => strategy?.estReward || 0,
    eggsPerDay: ({ strategy }) => (strategy?.duckHunt ? strategy.duckHunt.eggsPerDay : 0),
    priceWithPerch: ({ strategy }) => (strategy?.farming ? strategy.farming.priceWithPerch : 0),
    cardsLength: ({ strategy }) => (strategy ? strategy.duckWarsCards.length : 0),
};

const useSortedItems = <T extends SomeAsset | SomeDuck>(items: T[] | undefined = []): T[] => {
    const { currentParam } = useSorts('orderBy');
    const { currentParam: orderByAsc } = useSorts('orderByAsc');

    const { price: eggPrice, error: eggError } = usePrice('EGG/USDT');
    const { price: wavesPrice, error: wavesError } = usePrice('WAVES/USDT');
    const paramToSort = sortCases[currentParam];

    const byPriceWithPerch = sort(ascend(sortCases.priceWithPerch), items);
    const byCardsLength = sort(ascend(sortCases.cardsLength), byPriceWithPerch);

    const getUsdPrice = (item: T) => {
        if (item.auction.instantPrice) {
            if (item.auction.currency !== 'WAVES') {
                return (item.auction.instantPrice / EGG_DECIMALS) * eggPrice;
            } else {
                return (item.auction.instantPrice / WAVES_DECIMALS) * wavesPrice;
            }
        } else {
            return 0;
        }
    };

    if (isDevEnv()) return sort(orderByAsc ? ascend(paramToSort) : descend(paramToSort), byCardsLength);

    const sortedItems = [...items].sort((a, b) => {
        const isUsdBroken = eggError || wavesError;

        if (currentParam === 'buyoutPrice') {
            if (!isUsdBroken) {
                const priceA = getUsdPrice(a);
                const priceB = getUsdPrice(b);
                return priceA - priceB;
            } else {
                const currencyA = a.auction.currency;
                const currencyB = b.auction.currency;
                if (currencyA !== currencyB) {
                    if (currencyA === 'WAVES') return -1;
                    if (currencyB === 'WAVES') return 1;
                }

                const normPriceA =
                    currencyA === 'WAVES'
                        ? a.auction.instantPrice / WAVES_DECIMALS
                        : a.auction.instantPrice / EGG_DECIMALS;

                const normPriceB =
                    currencyB === 'WAVES'
                        ? b.auction.instantPrice / WAVES_DECIMALS
                        : b.auction.instantPrice / EGG_DECIMALS;

                return normPriceA - normPriceB;
            }
        }

        const valueA = paramToSort(a);
        const valueB = paramToSort(b);

        if (valueA < valueB) return -1;
        if (valueA > valueB) return 1;
        return 0;
    });

    return orderByAsc ? sortedItems : sortedItems.reverse();
};

export default useSortedItems;
