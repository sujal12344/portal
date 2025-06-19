import { PortfolioType } from '$/pages/PortfolioPage/utils/types';
import { Addresses } from '$shared/constants';
import { getAddress } from '$shared/domain/constants';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';
import { pluralize } from '$shared/utils';

export const filterItemsDefault = {
    canBreed: 'portfolio.filters.can_breed',
    achievements: 'portfolio.filters.achievements',
    connections: 'portfolio.filters.used_items',
    sterile: 'portfolio.filters.sterile',
};

export const lockedInDefault = ['portfolio.filters.on_farming', 'portfolio.filters.on_sale', 'portfolio.filters.idle'];

export const sortItemsDefault = {
    genes: 'portfolio.filters.genes',
    generation: 'portfolio.filters.generation',
    fp: 'portfolio.filters.fp',
    issueNumber: 'portfolio.filters.issue_number',
    // createdAt: 'portfolio.filters.hatch_date',
    rarity: 'portfolio.filters.rarity',
    bg: 'portfolio.filters.bg',
};

export const sortItemsDuck = {
    eggProduction: 'portfolio.filters.egg_production',
    ...sortItemsDefault,
    rarity: 'portfolio.filters.hunt_rarity',
    oldRarity: 'portfolio.filters.rarity',
};

export const sortItemsTurtle = (({ rarity, ...rest }) => rest)(sortItemsDefault);

export const sortItemsDucklings = {
    // generation: 'portfolio.filters.generation',
    level: 'portfolio.filters.level',
};

export const lockedInItems = (
    animal: AnimalType,
): { [key: string]: { filterParam: string | undefined; urlText: string } | false } => ({
    'All-Ducks': { filterParam: undefined, urlText: 'all' },
    'On-Farming': {
        filterParam: getAddress(
            `${animal === AnimalType.DUCKS ? animal : pluralize(animal)}_FARMING_DAPP` as keyof Addresses,
        ),
        urlText: 'on-farming',
    },
    'On-Vegg-Farming': animal === AnimalType.DUCKS && {
        filterParam: getAddress('VEGG_FARMING_DAPP'),
        urlText: 'on-vegg-farming',
    },
    'On-Sale': { filterParam: getAddress('AUCTION_DAPP'), urlText: 'on-sale' },
    'In-Duck-Wars': animal === AnimalType.DUCKS && {
        filterParam: getAddress('MANTLE_DAPP'),
        urlText: 'in-wars',
    },
    'In-Duck-Hunt': animal === AnimalType.DUCKS && {
        filterParam: getAddress('HUNT_DAPP'),
        urlText: 'in-hunt',
    },
    'Idle': {
        filterParam: 'unlocked',
        urlText: 'idle',
    },
});

export const getLockedByUrl = (animal: PortfolioType, tab: string): string | undefined => {
    switch (tab) {
        case 'all':
            return undefined;
        case 'on-farming':
            return getAddress(
                `${animal === AnimalType.DUCKS ? animal : pluralize(animal)}_FARMING_DAPP` as keyof Addresses,
            );

        case 'on-vegg-farming':
            return getAddress('VEGG_FARMING_DAPP');
        case 'on-sale':
            return getAddress('AUCTION_DAPP');
        case 'in-wars':
            return getAddress('MANTLE_DAPP');
        case 'in-hunt':
            return getAddress('HUNT_DAPP');
        case 'idle':
            return 'unlocked';
    }
};

export const sortData = (a: AllAnimalProps, b: AllAnimalProps, sortedBy: string): number => {
    const [, genesA, detailsA] = a.name.split('-');
    const [, genesB, detailsB] = b.name.split('-');

    const [sort, direction] = sortedBy.split('-');
    const ascending = direction === 'ASC' ? 1 : -1;

    const compare = (valueA: string | number | string[], valueB: string | number | string[]) => {
        if (typeof valueA === 'string' && typeof valueB === 'string') {
            return valueA.localeCompare(valueB) * ascending;
        }
        if (typeof valueA === 'number' && typeof valueB === 'number') {
            return (valueA - valueB) * ascending;
        }
        if (Array.isArray(valueA) && Array.isArray(valueB)) {
            return (valueA.length - valueB.length) * ascending;
        }
        return 0;
    };

    if (sort === 'genes') {
        return compare(genesA, genesB);
    }

    if (sort === 'generation') {
        return compare(detailsA[0], detailsB[0]);
    }

    if (sort === 'bg') {
        return compare(detailsA[1], detailsB[1]);
    }

    if (sort === 'eggProduction' && a.eggProduction && b.eggProduction) {
        return compare(Number(a.eggProduction), Number(b.eggProduction));
    }

    if (sort === 'fp') {
        const aFp =
            ('farmingPower' in a && a.farmingPower) ||
            (a.farmingParams && 'estimatedFarmingPower' in a.farmingParams && a.farmingParams.estimatedFarmingPower) ||
            (a.basePower as number);

        const bFp =
            ('farmingPower' in b && b.farmingPower) ||
            (b.farmingParams && 'estimatedFarmingPower' in b.farmingParams && b.farmingParams.estimatedFarmingPower) ||
            (b.basePower as number);

        return compare(aFp, bFp);
    }

    if (Array.isArray(a[sort]) && Array.isArray(b[sort])) {
        return compare(a[sort], b[sort]);
    }

    if (sort in a && sort in b) {
        return compare(a[sort], b[sort]);
    }

    return 1;
};
