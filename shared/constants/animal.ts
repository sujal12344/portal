import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalType } from '$shared/types/animals';
import { BULL_COLORS, Bulls } from './bulls';
import { CANINE_COLORS, Canines } from './canines';
import { DUCK_COLORS, Ducks } from './ducks';
import { EAGLE_COLORS, Eagles } from './eagles';
import { FELINE_COLORS, Felines } from './felines';
import { MUTANT_COLORS } from './mutants';
import { TURTLE_COLORS, Turtles } from './turtles';

export const ANIMAL_GENERATIONS = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

export const ANIMAL_GENERATION_NAMES: Record<
    (typeof ANIMAL_GENERATIONS)[number],
    { name: string; number: number; color: string }
> = {
    G: {
        name: 'Genesis',
        number: 1,
        color: 'bg-inverse',
    },
    H: {
        name: 'Hero',
        number: 2,
        color: 'bg-pink',
    },
    I: {
        name: 'Ideal',
        number: 3,
        color: 'bg-info',
    },
    K: {
        name: 'Knight',
        number: 4,
        color: 'bg-purple',
    },
    L: {
        name: 'Lord',
        number: 5,
        color: 'bg-primary',
    },
    M: {
        name: 'Magical',
        number: 6,
        color: 'bg-green',
    },
    N: {
        name: 'Natural',
        number: 7,
        color: 'bg-pink',
    },
    O: {
        name: 'Obstinate',
        number: 8,
        color: 'bg-purple',
    },
    J: {
        name: 'Jackpot',
        number: 0,
        color: 'bg-green',
    },
} as const;

// animalType should have the same value that AnimalType enum from types/animals.
export const ANIMAL_PROPERTIES = {
    [AnimalType.DUCKS]: {
        colors: DUCK_COLORS,
        genesis: Ducks,
        stakingItem: 'perches',
        stakingItemSingular: 'perch',
        animalType: 'DUCK',
    },
    [AnimalType.TURTLES]: {
        colors: TURTLE_COLORS,
        genesis: Turtles,
        stakingItem: 'beaches',
        stakingItemSingular: 'beach',
        animalType: 'TURTLE',
    },
    [AnimalType.CANINES]: {
        colors: CANINE_COLORS,
        genesis: Canines,
        stakingItem: 'dockings',
        stakingItemSingular: 'docking',
        animalType: 'CANINE',
    },
    [AnimalType.FELINES]: {
        colors: FELINE_COLORS,
        genesis: Felines,
        stakingItem: 'battlegrounds',
        stakingItemSingular: 'battleground',
        animalType: 'FELINE',
    },
    [AnimalType.MUTANTS]: {
        colors: MUTANT_COLORS,
        genesis: null,
        stakingItem: 'mutariums',
        stakingItemSingular: 'mutarium',
        animalType: 'MUTANT',
    },
    [AnimalType.EAGLES]: {
        colors: EAGLE_COLORS,
        genesis: Eagles,
        stakingItem: 'garages',
        stakingItemSingular: 'garage',
        animalType: 'EAGLE',
    },
    [AnimalType.BULLS]: {
        colors: BULL_COLORS,
        genesis: Bulls,
        stakingItem: 'stables',
        stakingItemSingular: 'stable',
        animalType: 'BULL',
    },
};

export const ANIMAL_TYPE_BY_PREFIX = {
    [ANIMAL_PREFIXES.DUCK]: AnimalType.DUCKS,
    [ANIMAL_PREFIXES.TURTLE]: AnimalType.TURTLES,
    [ANIMAL_PREFIXES.CANI]: AnimalType.CANINES,
    [ANIMAL_PREFIXES.FELI]: AnimalType.FELINES,
    [ANIMAL_PREFIXES.MTNT]: AnimalType.MUTANTS,
    [ANIMAL_PREFIXES.EAGL]: AnimalType.EAGLES,
    [ANIMAL_PREFIXES.BULL]: AnimalType.BULLS,
};
