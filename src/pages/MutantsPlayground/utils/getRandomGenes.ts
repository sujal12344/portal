import { genesisDucks, genesisCanines, genesisFelines, genesisTurtles, genesisEagles } from '$shared/constants';

const animalParameters = {
    D: Object.keys(genesisDucks),
    T: Object.keys(genesisTurtles),
    F: Object.keys(genesisFelines),
    C: Object.keys(genesisCanines),
    E: Object.keys(genesisEagles),
};

const animalGenes = ['D', 'T', 'F', 'C', 'E'];
export const GENE_LENGTH = 16;

const getRandomGenes = (): string => {
    let randomGenes = '';
    for (let i = 0; i < GENE_LENGTH / 2; i++) {
        const animalType = animalGenes[Math.floor(Math.random() * animalGenes.length)];
        const animalParam =
            animalParameters[animalType][Math.floor(Math.random() * animalParameters[animalType].length)];
        randomGenes += `${animalType}${animalParam}`;
    }
    return randomGenes;
};
export default getRandomGenes;
