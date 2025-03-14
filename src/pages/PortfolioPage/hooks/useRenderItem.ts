/* eslint-disable @typescript-eslint/no-explicit-any */

import { AllAnimalProps, AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';
import { PortfolioTabs, PortfolioType } from '$/pages/PortfolioPage/utils/types';

import { sortData } from '../components/DynamicFilters/PropsFilters/utils';

const useRenderItem = (
    data: any | undefined,
    lockedIn: string | undefined,
    searchParams: URLSearchParams,
    itemsPerPage: number,
    nftType: PortfolioType,
    tab: string,
    currentPage = '1',
): any => {
    const start = (Number(currentPage) - 1) * itemsPerPage;
    const end = start + itemsPerPage;

    const filterLocks = (locks: Array<{ dApp: string }>) => {
        if (Object.values(AnimalType).includes(nftType as AnimalType) && locks) {
            for (const lock of locks) {
                if (lockedIn && lock.dApp === lockedIn) return true;
            }
            if (locks.length === 0 && lockedIn === 'unlocked') return true;
            if (!lockedIn) return true;
        }
    };

    const filterProps = (item: AllAnimalProps) => {
        const filterParams = searchParams.getAll('filterBy');
        if (filterParams.length === 0) return true;

        const adjustedParams = filterParams.map((param) => {
            if (param === 'sterile') {
                return !item.canBreed;
            }
            return Array.isArray(item[param]) ? item[param].length !== 0 : item[param];
        });

        return adjustedParams.every((value) => value);
    };

    const filterRebirthClass = (item) => {
        const animalType = singularize(tab).toUpperCase();
        if (item.animalType === animalType) return true;
        if (tab === 'all') return true;
    };

    let totalItems = Array.isArray(data) ? [...data].reverse() : data;
    if (Object.values(AnimalType).includes(nftType as AnimalType)) {
        totalItems = totalItems?.filter((item) => filterLocks(item?.locks) && filterProps(item));
    } else if (nftType === PortfolioTabs.REBIRTH) {
        totalItems = totalItems?.filter((item) => filterRebirthClass(item));
    } else if (nftType === PortfolioTabs.ITEM) {
        return { data: totalItems, totalItems: totalItems ? Object.values(totalItems).flat().length : 0 };
    }

    let totalItemsSorted = totalItems;
    const sortParams = searchParams.get('sortBy');

    if (sortParams && Array.isArray(totalItems)) {
        totalItemsSorted = [...totalItems]?.sort((a, b) => sortData(a, b, sortParams));
    }

    return {
        data: totalItemsSorted?.slice(start, end),
        totalItems: totalItems?.length,
    };
};
export default useRenderItem;
