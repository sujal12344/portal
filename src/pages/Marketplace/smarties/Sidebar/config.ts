import {
    ANIMAL_GENERATION_NAMES,
    genesisCanines,
    genesisDucks,
    genesisEagles,
    genesisFelines,
    genesisTurtles,
} from '$shared/constants';
import { ARTEFACT_TYPE } from '$shared/enums';

import { EItemTypes } from '../../types';

export const COLORS_ITEMS = [
    {
        name: 'Y',
        title: 'background_colors.yellow',
    },
    {
        name: 'B',
        title: 'background_colors.blue',
    },
    {
        name: 'R',
        title: 'background_colors.red',
    },
    {
        name: 'G',
        title: 'background_colors.green',
    },
    {
        name: 'U',
        title: 'background_colors.universal',
    },
];

export const ANIMAL_COLORS_ITEMS = [
    {
        name: 'A',
        title: 'background_colors.red',
    },
    {
        name: 'B',
        title: 'background_colors.purple',
    },
    {
        name: 'C',
        title: 'background_colors.green',
    },
    {
        name: 'D',
        title: 'background_colors.blue',
    },
];

export const TURTLE_COLORS_ITEMS = [
    {
        name: 'R',
        title: 'background_colors.rock',
    },
    {
        name: 'S',
        title: 'background_colors.sand',
    },
    {
        name: 'G',
        title: 'background_colors.grass',
    },
    {
        name: 'D',
        title: 'background_colors.dirt',
    },
];

export const MUTANT_COLORS_ITEMS = [
    {
        name: 'A',
        title: 'background_colors.radioactive',
    },
    {
        name: 'B',
        title: 'background_colors.break_yard',
    },
    {
        name: 'C',
        title: 'background_colors.cyber',
    },
    {
        name: 'D',
        title: 'background_colors.damask',
    },
    {
        name: 'G',
        title: 'background_colors.galact',
    },
];

export const GENERATIONS_ITEMS = Object.entries(ANIMAL_GENERATION_NAMES)
    .sort()
    .map(([name, { name: title }]) => ({ name, title }));

export const BREEDING_ITEMS = [
    {
        name: 'canBreed',
        title: 'can_breed',
    },
    {
        name: 'sterile',
        title: 'sterile',
    },
];
export const PRICE_ITEMS = [
    {
        name: 'egg',
        title: 'eggs',
    },
    {
        name: 'waves',
        title: 'waves',
    },
];

export const GENES_ITEMS = Object.entries(genesisDucks).map(([name, { languageTag: title }]) => ({ name, title }));
export const TURTLE_GENES_ITEMS = Object.entries(genesisTurtles).map(([name, { languageTag: title }]) => ({
    name,
    title,
}));
export const MUTANT_GENES_ITEMS = [
    ...GENES_ITEMS.map((item) => ({ name: `D${item.name}`, title: item.title, type: EItemTypes.DUCKS })),
    ...TURTLE_GENES_ITEMS.map((item) => ({ name: `T${item.name}`, title: item.title, type: EItemTypes.TURTLES })),
];
export const FELINE_GENES_ITEMS = Object.entries(genesisFelines).map(([name, { languageTag: title }]) => ({
    name,
    title,
}));

export const CANINE_GENES_ITEMS = Object.entries(genesisCanines).map(([name, { languageTag: title }]) => ({
    name,
    title,
}));

export const EAGLE_GENES_ITEMS = Object.entries(genesisEagles).map(([name, { languageTag: title }]) => ({
    name,
    title,
}));

export const ACHIEVEMENTS_ITEMS = [
    {
        name: 'yes',
        title: 'has_achievements.yes',
    },
    {
        name: 'no',
        title: 'has_achievements.no',
    },
];

export const ARTEFACT_ITEMS = Object.values(ARTEFACT_TYPE)
    .sort()
    .map((name) => ({
        name,
        title: `${name.replace('-', '_').toLowerCase()}.title`,
    }));
