/**
 * Animal Test Configurations
 * Central configuration for all animal test suites
 */

import { AnimalConfig } from './animalTestGenerator';

export const DUCKS_CONFIG: AnimalConfig = {
    name: 'Duck',
    namePlural: 'Ducks',
    nameLower: 'duck',
    namePluralLower: 'ducks',
    apiBase: '/api/v2/ducks',
    cacheServiceMethods: {
        fetch: 'fetchDuck',
        fetchConnections: 'fetchDucksConnections',
        fetchLockedOn: 'fetchLockedOnAddressesDucks',
    },
    routerPaths: {
        details: '../../../../api/ducks/v2/details',
        many: '../../../../api/ducks/v2/many',
        achievements: '../../../../api/ducks/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_DUCK',
        COLLECTOR: 'DUCK_COLLECTOR',
        MASTER: 'DUCK_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const TURTLES_CONFIG: AnimalConfig = {
    name: 'Turtle',
    namePlural: 'Turtles',
    nameLower: 'turtle',
    namePluralLower: 'turtles',
    apiBase: '/api/v2/turtles',
    cacheServiceMethods: {
        fetch: 'fetchTurtle',
        fetchConnections: 'fetchTurtlesConnections',
        fetchLockedOn: 'fetchLockedOnAddressesTurtles',
    },
    routerPaths: {
        details: '../../../../api/turtles/v2/details',
        many: '../../../../api/turtles/v2/many',
        achievements: '../../../../api/turtles/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_TURTLE',
        COLLECTOR: 'TURTLE_COLLECTOR',
        MASTER: 'TURTLE_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const MUTANTS_CONFIG: AnimalConfig = {
    name: 'Mutant',
    namePlural: 'Mutants',
    nameLower: 'mutant',
    namePluralLower: 'mutants',
    apiBase: '/api/v2/mutants',
    cacheServiceMethods: {
        fetch: 'fetchMutant',
        fetchConnections: 'fetchMutantsConnections',
        fetchLockedOn: 'fetchLockedOnAddressesMutants',
    },
    routerPaths: {
        details: '../../../../api/mutants/v2/details',
        many: '../../../../api/mutants/v2/many',
        achievements: '../../../../api/mutants/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_MUTANT',
        COLLECTOR: 'MUTANT_COLLECTOR',
        MASTER: 'MUTANT_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const CANINES_CONFIG: AnimalConfig = {
    name: 'Canine',
    namePlural: 'Canines',
    nameLower: 'canine',
    namePluralLower: 'canines',
    apiBase: '/api/v2/canines',
    cacheServiceMethods: {
        fetch: 'fetchCanine',
        fetchConnections: 'fetchCaninesConnections',
        fetchLockedOn: 'fetchLockedOnAddressesCanines',
    },
    routerPaths: {
        details: '../../../../api/canines/v2/details',
        many: '../../../../api/canines/v2/many',
        achievements: '../../../../api/canines/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_CANINE',
        COLLECTOR: 'CANINE_COLLECTOR',
        MASTER: 'CANINE_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const FELINES_CONFIG: AnimalConfig = {
    name: 'Feline',
    namePlural: 'Felines',
    nameLower: 'feline',
    namePluralLower: 'felines',
    apiBase: '/api/v2/felines',
    cacheServiceMethods: {
        fetch: 'fetchFeline',
        fetchConnections: 'fetchFelinesConnections',
        fetchLockedOn: 'fetchLockedOnAddressesFelines',
    },
    routerPaths: {
        details: '../../../../api/felines/v2/details',
        many: '../../../../api/felines/v2/many',
        achievements: '../../../../api/felines/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_FELINE',
        COLLECTOR: 'FELINE_COLLECTOR',
        MASTER: 'FELINE_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const EAGLES_CONFIG: AnimalConfig = {
    name: 'Eagle',
    namePlural: 'Eagles',
    nameLower: 'eagle',
    namePluralLower: 'eagles',
    apiBase: '/api/v2/eagles',
    cacheServiceMethods: {
        fetch: 'fetchEagle',
        fetchConnections: 'fetchEaglesConnections',
        fetchLockedOn: 'fetchLockedOnAddressesEagles',
    },
    routerPaths: {
        details: '../../../../api/eagles/v2/details',
        many: '../../../../api/eagles/v2/many',
        achievements: '../../../../api/eagles/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_EAGLE',
        COLLECTOR: 'EAGLE_COLLECTOR',
        MASTER: 'EAGLE_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};

export const DUCKLINGS_CONFIG: AnimalConfig = {
    name: 'Duckling',
    namePlural: 'Ducklings',
    nameLower: 'duckling',
    namePluralLower: 'ducklings',
    apiBase: '/api/v2/ducklings',
    cacheServiceMethods: {
        fetch: 'fetchDuckling',
        fetchConnections: 'fetchDucklingsConnections',
        fetchLockedOn: 'fetchLockedOnAddressesDucklings',
    },
    routerPaths: {
        details: '../../../../api/ducklings/v2/details',
        many: '../../../../api/ducklings/v2/many',
        achievements: '../../../../api/ducklings/v2/achievements',
    },
    achievementTypes: {
        FIRST: 'FIRST_DUCKLING',
        COLLECTOR: 'DUCKLING_COLLECTOR',
        MASTER: 'DUCKLING_MASTER',
        BREEDING_EXPERT: 'BREEDING_EXPERT',
    },
};
