import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';

import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import turtlesService from '$/services/api/turtles';
import { isAssetId } from '$/utils/assets';
import ducksService from '$/services/api/ducks';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import mutantsService from '$/services/api/mutants';

export const animalDetailsQueryKey = (nftId: animalId): string[] => ['animal-details', nftId];

const changeServiceTypeAnimal = (animal: AnimalType) => {
    switch (animal) {
        case AnimalType.CANINES:
            return caninesService;
        case AnimalType.FELINES:
            return felinesService;
        case AnimalType.TURTLES:
            return turtlesService;
        case AnimalType.DUCKS:
            return ducksService;
        case AnimalType.MUTANTS:
            return mutantsService;
        default:
            return felinesService;
    }
};

const useAnimalDetails = (
    nftId: string,
    animalType: AnimalType,
): UseQueryResult<Exclude<AllAnimalProps, IMutantDetailsLocked | IDuckDetailsLocked>> => {
    // we exclude this types here because this hook don't add these services.
    const animalService = changeServiceTypeAnimal(animalType);
    return useQuery(animalDetailsQueryKey(nftId), async () => await animalService.fetchOneAnimalDetailsV2(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });
};

export default useAnimalDetails;
