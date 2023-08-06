export const Turtles = {
    AAAAAAAA: { name: 'Earthshield Protector' },
    BBBBBBBB: { name: 'Aquaflow Sentinel' },
    CCCCCCCC: { name: 'Flameheart Guardian' },
    DDDDDDDD: { name: 'Windwhisper Warden' },
    A: ['e', 'l', 'o', 'n', 'n', 'o', 'l', 'e'],
    B: ['s', 'a', 't', 'o', 's', 'h', 'i', 't'],
    C: ['d', 'o', 'g', 'e', 'e', 'g', 'o', 'd'],
    D: ['b', 'o', 'g', 'd', 'a', 'n', 'o', 'f'],
    E: ['c', 'h', 'a', 'd', 'a', 'd', 'c', 'h'],
    F: ['h', 'a', 'r', 'o', 'l', 'd', '', ''],
    G: ['p', 'e', 'p', 'e', 'p', 'e', 'p', 'e'],
    H: ['e', 'l', ' ', 'r', 'i', 's', 'i', 'tas'],
    I: ['d', 'r', 'u', 'c', 'k', 'j', 'e', 'nya'],
    K: ['dr', 'a', 'm', 'a', ' ', 'q', 'ue', 'en'],
    L: ['o', '', 's', 'e', 'n', 's', 'a', 'i'],
    M: ['c', 'o', 'u', 'gh', ' ', 'd', 'u', 'ck'],
    N: ['v', 'i', 'b', 'ing', ' ', 'd', 'u', 'ck'],
    O: ['br', 'o', 'k', 'ie', ' ', 'd', 'u', 'ck'],
    S: ['Cool '],
    T: ['Xmax '],
    W: ['S', 'a', 's', 'h', 'a', 'g', 'o', 'd'],
};

export const TURTLE_CURRENT_GENESIS = ['AAAAAAAA', 'BBBBBBBB', 'CCCCCCCC', 'DDDDDDDD'];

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
