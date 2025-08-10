import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { AnimalType, IAnimalDetailsLocked } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';

const animalDetailsQueryKey = (nftId: addressId): string[] => ['animals-details', nftId];

const useFetchOneAnimalDetails = (
    animalType: string,
    nftId: string,
    shelf?: number,
): UseQueryResult<IAnimalDetailsLocked> => {
    const animalName = singularize(animalType).toLocaleUpperCase();
    let animalDetails;
    switch (animalName) {
        case AnimalType.DUCKS:
            animalDetails = ducksService.fetchOneDuckDetailsV2(nftId);
            break;
        case AnimalType.TURTLES:
            animalDetails = turtlesService.getOneAnimalDetailsV2(nftId, true);
            break;
        case AnimalType.CANINES:
            animalDetails = caninesService.getOneAnimalDetailsV2(nftId, true);
            break;
        case AnimalType.FELINES:
            animalDetails = felinesService.getOneAnimalDetailsV2(nftId, true);
            break;
        case AnimalType.MUTANTS: {
            if (shelf === 1) animalDetails = ducksService.fetchOneDuckDetailsV2(nftId);
            else if (shelf === 2) animalDetails = turtlesService.getOneAnimalDetailsV2(nftId, true);
            break;
        }
    }

    return useQuery({
        queryKey: animalDetailsQueryKey(nftId),
        queryFn: () => animalDetails,
    });
};

export default useFetchOneAnimalDetails;
