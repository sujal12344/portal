import mutantsService from '$/services/api/mutants';
import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';
import { capitalize } from '$shared/utils';

export const getAnimalNameByGenotype = (genotype: string, animalType: AnimalType): string => {
    const animalProps = ANIMAL_PROPERTIES[animalType];
    const gene = genotype.split('-')[0];
    if (!animalProps) return '';

    if (animalProps.genesis) {
        const animalName = Object.entries(animalProps.genesis).find(([key]) => genotype.includes(key))?.[1] as {
            name: string;
        };

        if (animalName.name) return animalName.name;

        const name = gene
            .split('')
            .map((gene, index) => animalProps.genesis[gene]?.[index])
            .join('')
            .toLowerCase();

        return capitalize(name);
    }

    return mutantsService.getMutantNameFromGene(genotype);
};
