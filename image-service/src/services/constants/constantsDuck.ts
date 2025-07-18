import { Worlds } from '$shared/enums';
import { manyToOne } from '$shared/utils';
import { genesisGenesDucks } from '$shared/constants/ducks';

const createPart = (partName: string, variants: string[]) =>
    variants.reduce(
        (obj, variant) => ({
            ...obj,
            [variant]: require(`../../assets/ducks/parts/${partName}/${variant}.svg`).default,
        }),
        {},
    );

const standard = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I1', 'I2', 'K', 'L', 'M', 'N', 'O', 'P', 'W', 'Z'];
const withST = [...standard, 'S', 'T'];

export const DUCK_PARAMETER = {
    onHead: { ...createPart('on-head', withST) },
    eyebrows: createPart('eyebrows', standard),
    eyes: createPart('eyes', standard),
    beak: createPart('beak', standard),
    body: {
        ...createPart('body', standard),
        SUIT: require('../../assets/ducks/parts/body/SUIT.svg').default,
        JEDI: require('../../assets/ducks/parts/body/JEDI.svg').default,
    },
    head: {
        ...createPart('head', standard),
        SUIT: require('../../assets/ducks/parts/head/SUIT.svg').default,
        JEDI: require('../../assets/ducks/parts/head/JEDI.svg').default,
    },
    accessories: {
        ...createPart('accessories', standard),
        SUIT: require('../../assets/ducks/parts/accessories/SUIT.svg').default,
        JEDI: require('../../assets/ducks/parts/accessories/JEDI.svg').default,
    },
    rightWing: {
        ...createPart('right-wing', standard),
        JEDI: require('../../assets/ducks/parts/right-wing/JEDI.svg').default,
    },
    leftWing: createPart('left-wing', standard),
    tail: { ...createPart('tail', standard), JEDI: require('../../assets/ducks/parts/tail/JEDI.svg').default },
};

export const PERCH = {
    B: {
        styles: require('../../assets/ducks/perches/B/styles.css').default,
        front: require('../../assets/ducks/perches/B/front.svg').default,
        back: require('../../assets/ducks/perches/B/back.svg').default,
    },
    G: {
        styles: require('../../assets/ducks/perches/G/styles.css').default,
        front: require('../../assets/ducks/perches/G/front.svg').default,
        back: require('../../assets/ducks/perches/G/back.svg').default,
    },
    R: {
        styles: require('../../assets/ducks/perches/R/styles.css').default,
        front: require('../../assets/ducks/perches/R/front.svg').default,
        back: require('../../assets/ducks/perches/R/back.svg').default,
    },
    Y: {
        styles: require('../../assets/ducks/perches/Y/styles.css').default,
        front: require('../../assets/ducks/perches/Y/front.svg').default,
        back: require('../../assets/ducks/perches/Y/back.svg').default,
    },
};

// Build the list of style keys (excluding 'I', adding 'I1' and 'I2')
const duckStyleKeys = [...genesisGenesDucks.filter((v) => v !== 'I'), 'I1', 'I2'];

export const COMMON_DUCK_STYLE = Object.fromEntries(
    duckStyleKeys.map((key) => [key, require(`../../assets/styles/${key}.css`).default]),
);

export const JACKPOT_ALIAS = manyToOne({
    WWWWVTWO: [
        'WWWAVTWO',
        'WWWBVTWO',
        'WWWCVTWO',
        'WWWDVTWO',
        'WWWEVTWO',
        'WWWFVTWO',
        'WWWGVTWO',
        'WWWHVTWO',
        'WWWIVTWO',
        'WWWJVTWO',
    ],
    WWWMAHER: [
        'WWAMAHER',
        'WWBMAHER',
        'WWCMAHER',
        'WWDMAHER',
        'WWEMAHER',
        'WWFMAHER',
        'WWGMAHER',
        'WWHMAHER',
        'WWIMAHER',
    ],
});

export const ITEM_PARTS = {
    SUIT: {
        onHead: require('../../assets/ducks/parts/on-head/SUIT.svg').default,
        body: require('../../assets/ducks/parts/body/SUIT.svg').default,
        head: require('../../assets/ducks/parts/head/SUIT.svg').default,
        accessories: require('../../assets/ducks/parts/accessories/SUIT.svg').default,
        background: require('../../assets/ducks/parts/background/SUIT.svg').default,
        firstLayer: require('../../assets/ducks/parts/first-layer/SUIT.svg').default,
    },
    JEDI: {
        body: require('../../assets/ducks/parts/body/JEDI.svg').default,
        head: require('../../assets/ducks/parts/head/JEDI.svg').default,
        accessories: require('../../assets/ducks/parts/accessories/JEDI.svg').default,
        tail: require('../../assets/ducks/parts/tail/JEDI.svg').default,
        rightWing: require('../../assets/ducks/parts/right-wing/JEDI.svg').default,
    },
};

export const WORLD = { [Worlds.Wars]: 'JEDI', [Worlds.Hunt]: 'GLASSES', [Worlds.None]: '' } as const;
