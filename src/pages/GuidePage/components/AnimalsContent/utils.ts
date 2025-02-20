import {
    genesisGenesDucks,
    genesisGenesCanines,
    genesisGenesEagles,
    genesisGenesFelines,
    genesisGenesTurtles,
} from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { getRandomInt } from '$shared/utils/randoms';

const geneMap = {
    [AnimalType.DUCKS]: genesisGenesDucks,
    [AnimalType.TURTLES]: genesisGenesTurtles,
    [AnimalType.CANINES]: genesisGenesCanines,
    [AnimalType.FELINES]: genesisGenesFelines,
    [AnimalType.EAGLES]: genesisGenesEagles,
};

const getRandomGene = (selectedAnimal: AnimalType): string => {
    const variants = geneMap[selectedAnimal];
    const index = getRandomInt(0, variants.length - 1);
    return variants[index];
};

const getRandomGenotype = (selectedAnimal: AnimalType): string => {
    return Array.from({ length: 8 }, () => getRandomGene(selectedAnimal)).join('');
};
export default getRandomGenotype;
