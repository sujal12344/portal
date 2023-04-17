import { EMarketplaceSorting } from '../../types';

const rewardRatio = {
    name: EMarketplaceSorting.REWARD_RATIO,
    title: 'marketplace_rental.order_by.reward_ratio',
};

const capacity = {
    name: EMarketplaceSorting.CAPACITY,
    title: 'marketplace_rental.order_by.capacity',
};

const lockDuration = {
    name: EMarketplaceSorting.LOCK_DURATION,
    title: 'marketplace_rental.order_by.lockDuration',
};

const productivity = {
    name: EMarketplaceSorting.PRODUCTIVITY,
    title: 'marketplace_rental.order_by.productivity',
};

const getSortingItems = (): Array<{ name: EMarketplaceSorting; title: string }> => {
    const baseItems = [rewardRatio, capacity, lockDuration, productivity];

    return baseItems;
};

export default getSortingItems;
