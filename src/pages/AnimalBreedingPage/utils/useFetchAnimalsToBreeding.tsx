import { useQuery, UseQueryResult } from '@tanstack/react-query';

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
    claimedNftsId?: string[],
): UseQueryResult<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null> => {
    const isMutantCanineEnabled = useFeatureFlag('MUTANT_CANINE_ENABLED');
    const isMutantFelineEnabled = useFeatureFlag('MUTANT_FELINE_ENABLED');
    const isMutantEagleEnabled = useFeatureFlag('MUTANT_EAGLE_ENABLED');
    let animals: Promise<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2>> | null = null;
    switch (animalType) {
        case AnimalType.DUCKS:
            animals = ducksService
                .fetchFreeDucksBreeding(address)
                .then((ducks) => ducks.filter((duck) => !duck.genotype.endsWith('O')));
            break;
        case AnimalType.TURTLES:
            animals = turtlesService
                .fetchFreeTurtlesBreeding(address)
                .then((turtles) => turtles.filter((turtle) => !turtle.genotype.endsWith('O')));
            break;
        case AnimalType.CANINES:
            animals = caninesService
                .fetchFreeAnimalsBreeding(address)
                .then((canines) => canines.filter((canine) => !canine.genotype.endsWith('O')));
            break;
        case AnimalType.FELINES:
            animals = felinesService
                .fetchFreeAnimalsBreeding(address)
                .then((felines) => felines.filter((feline) => !feline.genotype.endsWith('O')));
            break;
        case AnimalType.EAGLES:
            animals = eaglesService
                .fetchFreeAnimalsBreeding(address)
                .then((eagles) => eagles.filter((eagle) => !eagle.genotype.endsWith('O')));
            break;
        case AnimalType.MUTANTS:
            animals = Promise.all([
                ducksService.fetchFreeDucksBreeding(address, 'O'),
                turtlesService.fetchFreeTurtlesBreeding(address, 'O'),
                isMutantCanineEnabled ? caninesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
                isMutantFelineEnabled ? felinesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
                isMutantEagleEnabled ? eaglesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
            ]).then((results) =>
                results
                    .flat()
                    .filter((animal) => animal.genotype.endsWith('O'))
                    .sort((a, b) => a.type.localeCompare(b.type)),
            );
            break;
        default:
            animals = ducksService
                .fetchFreeDucksBreeding(address)
                .then((ducks) => ducks.filter((duck) => !duck.genotype.endsWith('O')));
            break;
    }

    return useQuery({
        queryKey: ['animal-to-breeding-query-key', animalType, shelf, claimedNftsId],
        queryFn: async () => animals,
        staleTime: Infinity,
    });
};

export default useFetchAnimalsToBreeding;
