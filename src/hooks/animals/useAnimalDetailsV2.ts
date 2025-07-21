import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';
import { AllAnimalProps, AnimalType } from '$shared/types/animals';

import caninesService from '$/services/api/canines';
import felinesService from '$/services/api/felines';
import turtlesService from '$/services/api/turtles';
import { isAssetId } from '$/utils/assets';
import eaglesService from '$/services/api/eagles';
import ducksService from '$/services/api/ducks';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import mutantsService from '$/services/api/mutants';

export const animalDetailsQueryKey = (nftId: animalId, refetchQuery?: string): string[] => [
    'animal-details',
    nftId,
    refetchQuery || '',
];

const changeServiceTypeAnimal = (animal: AnimalType) => {
    switch (animal) {
        case AnimalType.TURTLES:
            return turtlesService;
        case AnimalType.CANINES:
            return caninesService;
        case AnimalType.FELINES:
            return felinesService;
        case AnimalType.EAGLES:
            return eaglesService;
        case AnimalType.DUCKS:
            return ducksService;
        case AnimalType.MUTANTS:
            return mutantsService;
        default:
            return felinesService;
    }
};

const useAnimalDetails = (nftId: string, animalType: AnimalType, refetchQuery?: string | number) => {
    const animalService = changeServiceTypeAnimal(animalType);
    return useQuery({
        queryKey: animalDetailsQueryKey(nftId, String(refetchQuery)),
        queryFn: async () =>
            (await animalService.fetchOneAnimalDetailsV2(nftId)) as Exclude<
                AllAnimalProps,
                IMutantDetailsLocked | IDuckDetailsLocked
            >,
        enabled: isAssetId(nftId),
        staleTime: 5 * ONE_MINUTE,
        placeholderData: !!refetchQuery ? keepPreviousData : undefined,
    });
};

export default useAnimalDetails;
