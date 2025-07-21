import { uniqBy } from 'ramda';
import { useQuery } from '@tanstack/react-query';

import { ANIMAL_PREFIXES } from '$shared/enums';
import { PossibleMutant, WithRarityParams } from '$shared/types';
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

const useChanceToGetAnimal = (firstAnimalName: string, secondAnimalName: string) => {
    const type =
        firstAnimalName.split('-')[0] === secondAnimalName.split('-')[0]
            ? (firstAnimalName.split('-')[0] as ANIMAL_PREFIXES)
            : ANIMAL_PREFIXES.MTNT;
    const animalBreedingService = getService(type);
    return useQuery({
        queryKey: chanceToGetAnimalQueryKey(firstAnimalName, secondAnimalName),
        queryFn: async () => {
            const possibleAnimals = await animalBreedingService.getPossibleAnimals(firstAnimalName, secondAnimalName);
            const uniqueAnimals = uniqBy(({ genotype }) => genotype, possibleAnimals);
            let result: Array<(PossibleAnimal | PossibleMutant) & { rarity: number }>;
            if (type === ANIMAL_PREFIXES.MTNT) {
                const newProbMutantList = mutantsBreedingService.addMutarionProb(uniqueAnimals as PossibleMutant[]);
                const rarityMutantList = await mutantsBreedingService.addRarityMutants(
                    newProbMutantList as PossibleMutant[],
                );
                result = rarityMutantList;
            } else {
                result = (await productionService.addRarityCleanAnimals(
                    uniqueAnimals,
                    { newDucks: true },
                    type,
                )) as Array<PossibleAnimal & WithRarityParams>;
            }
            return result;
        },
        staleTime: Infinity,
    });
};
export default useChanceToGetAnimal;
