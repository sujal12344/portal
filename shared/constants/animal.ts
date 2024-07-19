export const ANIMAL_GENERATIONS = ['G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O'];

export const ANIMAL_GENERATION_NAMES: Record<
    (typeof ANIMAL_GENERATIONS)[number],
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

export const ANIMAL_COLORS = {
    A: 'd76660',
    B: 'a955eb',
    C: '319851',
    D: '52c5ff',
};
