import { useQuery, UseQueryResult } from 'react-query';

import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';

import caninesService from '$/services/api/canines/instance';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines/instance';
import turtlesService from '$/services/api/turtles';

const animalDetailsQueryKey = (nftId: addressId): string[] => ['animals-details', nftId];

const useFetchOneAnimalDetails = (animalType: string, nftId: string): UseQueryResult<IAnimalDetailsV2> => {
    let animalDetails;

    if (animalType.toUpperCase() === AnimalType.DUCKS || animalType.toUpperCase().includes(AnimalType.DUCKS)) {
        animalDetails = ducksService.getOneDuckDetails(nftId);
    } else if (
        animalType.toUpperCase() === AnimalType.TURTLES ||
        animalType.toUpperCase().includes(AnimalType.TURTLES)
    ) {
        animalDetails = turtlesService.getOneAnimalDetails(nftId);
    } else if (
        animalType.toUpperCase() === AnimalType.CANINES ||
        animalType.toUpperCase().includes(AnimalType.CANINES)
    ) {
        animalDetails = caninesService.getOneAnimalDetailsV2(nftId);
    } else if (
        animalType.toUpperCase() === AnimalType.FELINES ||
        animalType.toUpperCase().includes(AnimalType.FELINES)
    ) {
        animalDetails = felinesService.getOneAnimalDetailsV2(nftId);
    }

    // if (animalDetails) animalDetails.filter((detail) => detail.canBreed && !ducksService.isLastGeneration(detail.name))

    return useQuery(animalDetailsQueryKey(nftId), () => animalDetails, {
        cacheTime: 0,
    });
};

export default useFetchOneAnimalDetails;
