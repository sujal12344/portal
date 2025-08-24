import { uniqBy } from 'ramda';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { WithRarityParams } from '$shared/types';
import { PossibleAnimal } from '$shared/types/animals';

import breedingService from '$/services/api/breeding';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import felineBreedingService from '$/services/api/feline-breeding';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import productionService from '$/services/api/production';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import eagleBreedingService from '$/services/api/eagles-breeding';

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
        case ANIMAL_PREFIXES.EAGL:
            return eagleBreedingService;
        case ANIMAL_PREFIXES.BULL:
            return eagleBreedingService; // TODO: should be changed to eagle breeding asap
        default:
            return breedingService;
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
    return useQuery<Array<PossibleAnimal & WithRarityParams>>({
        queryKey: chanceToGetAnimalQueryKey(firstAnimalName, secondAnimalName),
        queryFn: async (): Promise<Array<PossibleAnimal & WithRarityParams>> => {
            const possibleAnimals = await animalBreedingService.getPossibleAnimals(firstAnimalName, secondAnimalName);
            //TODO: fix up this unique filtering, it kills everything
            const uniqueAnimals = uniqBy(({ genotype }) => genotype, possibleAnimals);
            if (type === ANIMAL_PREFIXES.MTNT) {
                const mutantsWithRarity = await mutantsBreedingService.addRarityMutants(uniqueAnimals);
                return mutantsWithRarity.map((animal, index) => ({
                    ...animal,
                    genotype: uniqueAnimals[index].genotype,
                    probability: uniqueAnimals[index].probability,
                    eggProduction: '0',
                }));
            }

            const animalsWithRarity = await productionService.addRarityCleanAnimals(
                uniqueAnimals,
                { newDucks: true },
                type,
            );

            const result = animalsWithRarity.map((animal, index) => ({
                ...animal,
                genotype: uniqueAnimals[index].genotype,
                probability: uniqueAnimals[index].probability,
            }));

            return result as Array<PossibleAnimal & WithRarityParams>;
        },
        staleTime: Infinity,
    });
};
export default useChanceToGetAnimal;
