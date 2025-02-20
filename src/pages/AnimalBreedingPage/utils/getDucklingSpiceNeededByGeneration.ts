import { ANIMAL_GENERATION_NAMES, SPICE_DECIMALS } from '$shared/constants';

const getDucklingSpiceNeededByGeneration = (firstAnimal: string, secondAnimal: string): integer => {
    const firstGeneration = firstAnimal.split('-')[2][0];
    const secondGeneration = secondAnimal.split('-')[2][0];

    if (!firstGeneration || !secondGeneration) return 0 as integer;

    const firstGenNumber = ANIMAL_GENERATION_NAMES[firstGeneration].number;
    const secondGenNumber = ANIMAL_GENERATION_NAMES[secondGeneration].number;

    const nextGenNumber = Math.max(firstGenNumber, secondGenNumber) + 1;

    return (nextGenNumber * 10 * SPICE_DECIMALS) as integer;
};

export default getDucklingSpiceNeededByGeneration;
