import { useQuery, UseQueryResult } from 'react-query';
import { uniqBy } from 'ramda';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { PossibleAnimal } from '$shared/types/animals';
import { WithRarityParams } from '$shared/types';

import breedingService from '$/services/api/breeding';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import felineBreedingService from '$/services/api/feline-breeding';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import productionService from '$/services/api/production';
import mutantsBreedingService from '$/services/api/mutants-breeding';

export const chanceToGetAnimalQueryKey = (firstAnimalName: string, secondAnimalName: string): string[] => [
    'chances-to-get-animal-from',
    firstAnimalName,
    secondAnimalName,
];

const getService = (prefix: ANIMAL_PREFIXES) => {
    switch (prefix) {
        case ANIMAL_PREFIXES.DUCK:
            return breedingService;
        case ANIMAL_PREFIXES.TURTLE:
            return turtlesBreedingService;
        case ANIMAL_PREFIXES.CANI:
            return caninesBreedingService;
        case ANIMAL_PREFIXES.FELI:
            return felineBreedingService;
        case ANIMAL_PREFIXES.MTNT:
            return mutantsBreedingService;
    }
};

const useChanceToGetAnimal = (
    firstAnimalName: string,
    secondAnimalName: string,
): UseQueryResult<Array<PossibleAnimal & WithRarityParams>> => {
    const type =
        firstAnimalName.split('-')[0] === secondAnimalName.split('-')[0]
            ? (firstAnimalName.split('-')[0] as ANIMAL_PREFIXES)
            : ANIMAL_PREFIXES.MTNT;
    const animalBreedingService = getService(type);
    return useQuery(
        chanceToGetAnimalQueryKey(firstAnimalName, secondAnimalName),
        async () => {
            const possibleAnimals = await animalBreedingService.getPossibleAnimals(firstAnimalName, secondAnimalName);
            uniqBy(({ genotype }) => genotype, possibleAnimals);
            if (type === ANIMAL_PREFIXES.MTNT) {
                return mutantsBreedingService.addRarityMutants(possibleAnimals);
            }
            return productionService.addRarityCleanAnimals(possibleAnimals, { newDucks: true }, type);
        },
        { staleTime: Infinity },
    );
};
export default useChanceToGetAnimal;
