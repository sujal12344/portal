import { isDevEnv } from '$shared/utils';
import { IDuckStrategy } from '$shared/types/marketplaces';

import { sort, ascend, descend } from '$/utils/functional';

import useSorts from './useSorts';

type SomeAsset = {
    strategy?: IDuckStrategy;
    auction: {
        instantPriceUsd: number;
        startPriceUsd: number;
        highestBidUsd: number;
    };
};

type SomeDuck = SomeAsset & {
    rarity: number;
};

const sortCases: Record<string, (offer: SomeAsset | SomeDuck) => string | number | boolean> = {
    rarity: (asset) => ('rarity' in asset ? asset.rarity : 0),
    buyoutPrice: ({ auction }) => auction.instantPriceUsd,
    initialPrice: ({ auction }) => auction.startPriceUsd,
    highestBid: ({ auction }) => auction.highestBidUsd,
    estBuyback: ({ strategy }) => strategy?.estBuyback || 0,
    estReward: ({ strategy }) => strategy?.estReward || 0,
    speed: ({ strategy }) => (strategy?.metaRace ? strategy.metaRace.params.speed : 0),
    weight: ({ strategy }) => (strategy?.metaRace ? strategy.metaRace.params.weight : 0),
    control: ({ strategy }) => (strategy?.metaRace ? strategy.metaRace.params.control : 0),
    eggsPerDay: ({ strategy }) => (strategy?.duckHunt ? strategy.duckHunt.eggsPerDay : 0),
    priceWithPerch: ({ strategy }) => (strategy?.farming ? strategy.farming.priceWithPerch : 0),
    cardsLength: ({ strategy }) => (strategy ? strategy.duckWarsCards.length : 0),
};

const useSortedItems = <T extends SomeAsset | SomeDuck>(items: T[] | undefined = []): T[] => {
    const { currentParam } = useSorts('orderBy');
    const { currentParam: orderByAsc } = useSorts('orderByAsc');

    const paramToSort = sortCases[currentParam];

    const byPriceWithPerch = sort(ascend(sortCases.priceWithPerch), items);
    const byCardsLength = sort(ascend(sortCases.cardsLength), byPriceWithPerch);

    return sort(orderByAsc ? ascend(paramToSort) : descend(paramToSort), isDevEnv() ? byCardsLength : items);
};

export default useSortedItems;
