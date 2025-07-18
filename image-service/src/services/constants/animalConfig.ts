// animalConfig.ts

import { genesisGenesCanines } from '$shared/constants/canines';
import { genesisGenesEagles } from '$shared/constants/felines';
import { genesisGenesFelines } from '$shared/constants/eagles';
import { genesisGenesTurtles } from '$shared/constants/turtles';
import { genesisGenesDucks } from '$shared/constants/ducks';

const parts = ['on-head', 'eyebrows', 'eyes', 'beak', 'body', 'head', 'accessories', 'right-wing', 'left-wing', 'tail'];

const ANIMAL_PROPERTIES = {
    duck: {
        name: 'ducks',
        acronym: 'DUCK',
        variants: [...genesisGenesDucks.filter((v) => v !== 'I'), 'I1', 'I2'],
    },
    bull: {
        name: 'bulls',
        acronym: 'BULL',
        variants: ['A', 'B', 'C', 'D'],
    },
    canine: {
        name: 'canines',
        acronym: 'CANI',
        variants: genesisGenesCanines,
    },
    eagle: {
        name: 'eagles',
        acronym: 'EAGL',
        variants: genesisGenesEagles,
    },
    feline: {
        name: 'felines',
        acronym: 'FELI',
        variants: genesisGenesFelines,
    },
    turtle: {
        name: 'turtles',
        acronym: 'TRTL',
        variants: genesisGenesTurtles,
    },
};

export const animalConfigs = Object.fromEntries(
    Object.entries(ANIMAL_PROPERTIES).map(([type, props]) => [
        type,
        {
            animal: props.name,
            stylePrefix: `${props.acronym}-`,
            variants: props.variants,
            parts,
        },
    ]),
);
