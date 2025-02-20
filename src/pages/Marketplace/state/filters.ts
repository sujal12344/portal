import { atom } from 'recoil';

import { ANIMAL_GENERATIONS } from '$shared/constants';
import { getItemGroups } from '$shared/domain/items';
import { ARTEFACT_TYPE } from '$shared/enums';

import { MAX_BUDGET_TO, MAX_FARM_POWER_TO } from '../constants';
import { EDealTypes, EItemTypes, EStrategies } from '../types';

export type Filters = {
    artefactTypes: string[];
    breeding: string[];
    price: string[];
    budgetFrom?: number;
    budgetTo?: number;
    farmingPowerFrom?: number;
    farmingPowerTo?: number;
    colors: string[];
    dealType: EDealTypes;
    generations: string[];
    hasAchievements: string[];
    itemType: EItemTypes;
    rarityFrom?: number;
    rarityTo?: number;
    selectedGenes: string[];
    strategy: EStrategies;
    cataloguePlacement: string[];
    uniqueGenes: string[];
};

const getDefaultValues = (obj: Record<string, unknown>): string[] => Object.keys(obj).map((key) => key);

export const DEFAULT_FILTERS = {
    artefactTypes: Object.values(ARTEFACT_TYPE),
    breeding: ['canBreed', 'sterile'],
    price: ['egg', 'waves'],
    budgetFrom: 0,
    budgetTo: MAX_BUDGET_TO,
    farmingPowerFrom: 0,
    farmingPowerTo: MAX_FARM_POWER_TO,
    colors: ['G', 'Y', 'R', 'B', 'U', 'A', 'B', 'C', 'D'],
    dealType: EDealTypes.INSTANT,
    generations: ANIMAL_GENERATIONS,
    hasAchievements: ['yes', 'no'],
    itemType: EItemTypes.DUCKS,
    rarityFrom: 0,
    rarityTo: 100,
    selectedGenes: getDefaultValues({}),
    strategy: EStrategies.JUST_TO_HAVE,
    cataloguePlacement: getItemGroups(),
    uniqueGenes: ['0', '1', '2', '3', '4', '5', '6', '7', '8'],
};

const filtersAtom = atom<Filters>({
    key: 'marketplace.filters',
    default: DEFAULT_FILTERS,
});

export default filtersAtom;
