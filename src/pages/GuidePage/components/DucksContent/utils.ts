import { getRandomInt } from '$shared/utils/randoms';

const variants = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

export const getRandomGene = (): string => {
    const index = getRandomInt(0, variants.length - 1);

    return variants[index];
};

export const getRandomGenotype = (): string => Array(8).fill('').map(getRandomGene).join('');
