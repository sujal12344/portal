export const Turtles = {
    AAAAAAAA: { name: 'Earthshield Protector' },
    BBBBBBBB: { name: 'Aquaflow Sentinel' },
    CCCCCCCC: { name: 'Flameheart Guardian' },
    DDDDDDDD: { name: 'Windwhisper Warden' },
    A: ['ear', 'ths', 'hie', 'ld', ' ', 'pro', 'tec', 'tor'],
    B: ['aq', 'ua', 'fl', 'ow', ' ', 'sent', 'in', 'el'],
    C: ['fla', 'me', 'hea', 'rt', ' ', 'gu', 'ard', 'ian'],
    D: ['win', 'dwh', 'isp', 'er', ' ', 'war', 'de', 'n'],
};

export const genesisTurtles = {
    A: {
        languageTag: 'marketplace.has_genes.earth',
    },
    B: {
        languageTag: 'marketplace.has_genes.aqua',
    },
    C: {
        languageTag: 'marketplace.has_genes.flame',
    },
    D: {
        languageTag: 'marketplace.has_genes.wind',
    },
};

export const TURTLE_CURRENT_GENESIS = ['AAAAAAAA', 'BBBBBBBB', 'CCCCCCCC', 'DDDDDDDD', 'EEEEEEEE'];

export const TurtleColorNames = {
    B: 'Blue',
    R: 'Red',
    Y: 'Yellow',
    G: 'Green',
    J: 'Jackpot',
    U: 'Purple',
};

export const TURTLE_GENERATIONS = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

export const TURTLE_GENERATION_NAMES: Record<
    typeof TURTLE_GENERATIONS[number],
    { name: string; number: number; color: string }
> = {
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
    J: {
        name: 'Jackpot',
        number: 0,
        color: 'bg-green',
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
    G: {
        name: 'Genesis',
        number: 1,
        color: 'bg-inverse',
    },
} as const;
