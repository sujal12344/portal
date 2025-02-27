import { useQuery, UseQueryResult } from 'react-query';

import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';
import eaglesService from '$/services/api/eagles';

const useFetchAnimalsToBreeding = (
    animalType: AnimalType,
    address: string,
    shelf: number | undefined,
): UseQueryResult<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null> => {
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
            if (shelf === 1) {
                animals = ducksService.fetchFreeDucksBreeding(address, true);
            } else if (shelf === 2) {
                animals = turtlesService.fetchFreeTurtlesBreeding(address, true);
            }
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
