import { atom, selector } from 'recoil';

import { RentalplaceView } from '$shared/types/marketplaces';
import { toRecord } from '$shared/utils';

import { MAX_CAPACITY, MAX_DAILY_EGG, MAX_PRODUCTIVITY } from '../constants';
import lockButtons from '../smarties/LockTimeInDays/lockButtons';
import staticKeysAtom from './rentStaticKeys';

export type Filters = {
    activeTab: RentalplaceView;
    productivityFrom?: number;
    productivityTo?: number;
    rewardFrom?: number;
    rewardTo?: number;
    capacityFrom?: number;
    capacityTo?: number;
    dailyEggFrom?: number;
    dailyEggTo?: number;
    lockTimeInDays?: string[] | null;
};

export const DEFAULT_FILTERS = {
    activeTab: RentalplaceView.OFFERS,
    productivityFrom: 0,
    productivityTo: MAX_PRODUCTIVITY,
    rewardFrom: null,
    rewardTo: null,
    capacityFrom: 0,
    capacityTo: MAX_CAPACITY,
    dailyEggFrom: 0,
    dailyEggTo: MAX_DAILY_EGG,
    lockTimeInDays: lockButtons.map(({ id }) => id),
};

const getDefaultValue = () => {
    const queryString = window.location.search;
    const url = new URLSearchParams(queryString);

    return toRecord(
        Object.entries(DEFAULT_FILTERS),
        ([key]) => key,
        ([key, value]) => {
            if (!url.has(key)) {
                return value;
            }
            if (!Array.isArray(value)) {
                return url.get(key);
            }

            return url.getAll(key).length ? url.getAll(key) : value;
        },
    ) as Filters;
};

export const filtersAtom = atom<Filters>({
    key: 'marketplace_rental.filters',
    default: getDefaultValue(),
});

export const filtersAtomSelector = selector<Filters>({
    key: 'marketplace_rental.filters_selector',
    get: ({ get }) => {
        const filters = get(filtersAtom);
        const { minRewardPercentage, maxRewardPercentage } = get(staticKeysAtom);

        return {
            ...filters,
            rewardFrom: filters.rewardFrom ?? 100 - maxRewardPercentage,
            rewardTo: filters.rewardTo ?? 100 - minRewardPercentage,
        };
    },
});
