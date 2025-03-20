import { useQuery, UseQueryResult } from 'react-query';

import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';
import eaglesService from '$/services/api/eagles';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

const useFetchAnimalsToBreeding = (
    animalType: AnimalType,
    address: string,
    shelf: number | undefined,
): UseQueryResult<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null> => {
    const isMutantCanineEnabled = useFeatureFlag('MUTANT_CANINE_ENABLED');
    const isMutantFelineEnabled = useFeatureFlag('MUTANT_FELINE_ENABLED');
    const isMutantEagleEnabled = useFeatureFlag('MUTANT_EAGLE_ENABLED');
    let animals: Promise<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2>> | null = null;
    switch (animalType) {
        case AnimalType.DUCKS:
            animals = ducksService.fetchFreeDucksBreeding(address);
            break;
        case AnimalType.TURTLES:
            animals = turtlesService.fetchFreeTurtlesBreeding(address);
            break;
        case AnimalType.CANINES:
            animals = caninesService.fetchFreeAnimalsBreeding(address);
            break;
        case AnimalType.FELINES:
            animals = felinesService.fetchFreeAnimalsBreeding(address);
            break;
        case AnimalType.EAGLES:
            animals = eaglesService.fetchFreeAnimalsBreeding(address);
            break;
        case AnimalType.MUTANTS:
            animals = Promise.all([
                ducksService.fetchFreeDucksBreeding(address, true),
                turtlesService.fetchFreeTurtlesBreeding(address, true),
                isMutantCanineEnabled ? caninesService.fetchFreeAnimalsBreeding(address, true) : Promise.resolve([]),
                isMutantFelineEnabled ? felinesService.fetchFreeAnimalsBreeding(address, true) : Promise.resolve([]),
                isMutantEagleEnabled ? eaglesService.fetchFreeAnimalsBreeding(address, true) : Promise.resolve([]),
            ]).then((results) =>
                results
                    .flat()
                    .filter((animal) => animal.genotype.endsWith('O'))
                    .sort((a, b) => a.type.localeCompare(b.type)),
            );
            break;
        default:
            animals = ducksService.fetchFreeDucksBreeding(address);
            break;
    }

    return useQuery(['animal-to-breeding-query-key', animalType, shelf], async () => animals, {
        staleTime: Infinity,
    });
};

export default useFetchAnimalsToBreeding;
