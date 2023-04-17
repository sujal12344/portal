import type { Filters } from '../../state/filters';
import { EDealTypes, EItemTypes, EMarketplaceSorting, EStrategies } from '../../types';

const highestBid = {
    name: EMarketplaceSorting.HIGHEST_BID,
    title: 'marketplace.order_by.highest_bid',
};

const getBuyoutPrice = (dealType: EDealTypes) => ({
    name: EMarketplaceSorting.BUYOUT_PRICE,
    title: `marketplace.order_by.${dealType === EDealTypes.INSTANT ? 'price' : 'buyout_price'}`,
});

const initialPrice = {
    name: EMarketplaceSorting.INITIAL_PRICE,
    title: 'marketplace.order_by.initial_price',
};

const rarity = {
    name: EMarketplaceSorting.RARITY,
    title: 'marketplace.order_by.rarity',
};

const estBuyback = {
    name: EMarketplaceSorting.EST_BUYBACK,
    title: 'marketplace.order_by.est_buyback',
};

const estReward = {
    name: EMarketplaceSorting.EST_REWARD,
    title: 'marketplace.order_by.est_reward',
};

const speed = {
    name: EMarketplaceSorting.SPEED,
    title: 'marketplace.order_by.speed',
};

const weight = {
    name: EMarketplaceSorting.WEIGHT,
    title: 'marketplace.order_by.weight',
};

const control = {
    name: EMarketplaceSorting.CONTROL,
    title: 'marketplace.order_by.control',
};

const eggsPerDay = {
    name: EMarketplaceSorting.EGGS_PER_DAY,
    title: 'marketplace.order_by.eggs_per_day',
};

const getSortingItems = ({
    dealType,
    itemType,
    strategy,
}: {
    itemType: Filters['itemType'];
    dealType: Filters['dealType'];
    strategy: Filters['strategy'];
}): Array<{ name: EMarketplaceSorting; title: string }> => {
    const price = getBuyoutPrice(dealType);
    const baseItems = [highestBid, price, initialPrice];

    if (itemType === EItemTypes.DUCKS) {
        baseItems.unshift(rarity);
    }

    if (itemType === EItemTypes.ITEMS) {
        return [price];
    }

    if (dealType === EDealTypes.INSTANT) {
        if (strategy === EStrategies.FARMING) {
            return [rarity, price, estBuyback];
        }

        if (strategy === EStrategies.DUCK_WARS) {
            return [rarity, price, estReward];
        }

        if (strategy === EStrategies.METARACE) {
            return [rarity, price, speed, weight, control];
        }

        if (strategy === EStrategies.COLLECTION) {
            return [price];
        }

        if (strategy === EStrategies.DUCK_HUNT) {
            return [eggsPerDay, rarity, price];
        }

        return [rarity, price];
    }

    if (strategy === EStrategies.METARACE) {
        return [...baseItems, speed, weight, control];
    }

    if (strategy === EStrategies.COLLECTION) {
        return [highestBid, price, initialPrice];
    }

    if (strategy === EStrategies.DUCK_HUNT) {
        return [eggsPerDay, ...baseItems];
    }

    return baseItems;
};

export default getSortingItems;
