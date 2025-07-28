import { AnimalType, HatchingAnimalsParams } from '$shared/types/animals';

import useAuth from '$/hooks/useAuth';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import eaglesBreedingService from '$/services/api/eagles-breeding';
import felineBreedingService from '$/services/api/feline-breeding';
import { useQuery, UseQueryResult } from 'react-query';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import breedingService from '$/services/api/breeding';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import queryClient from '$/services/query-client';
import caninesIncubatorService from '$/services/api/canines-incubator';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import incubatorService from '$/services/api/incubator';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import felinesIncubatorService from '$/services/api/felines-incubator';
import { AllAnimalIncubatorServices } from '$/types/animal';

const useAnimalBreedingDataQueryKey = (
    animalType: AnimalType,
    dataType: 'hatching' | 'breeding',
    address: string,
    claimedNftsId: string | undefined = '',
) => [dataType, animalType, address, claimedNftsId];

const useAnimalHatchBreedingData = (
    animalType: AnimalType,
    dataType: 'hatching' | 'breeding',
    options: {
        claimedNftsId?: string[];
        claimedPreviousId?: string[];
    },
): UseQueryResult<HatchingAnimalsParams[]> => {
    const { userAddress: address } = useAuth();

    const animalBreedingService = {
        [AnimalType.DUCKS]: breedingService,
        [AnimalType.TURTLES]: turtlesBreedingService,
        [AnimalType.CANINES]: caninesBreedingService,
        [AnimalType.FELINES]: felineBreedingService,
        [AnimalType.EAGLES]: eaglesBreedingService,
        [AnimalType.MUTANTS]: mutantsBreedingService,
    };

    const animalIncubatorService: { [key: string]: AllAnimalIncubatorServices } = {
        [AnimalType.DUCKS]: incubatorService,
        [AnimalType.TURTLES]: turtlesIncubatorService,
        [AnimalType.CANINES]: caninesIncubatorService,
        [AnimalType.FELINES]: felinesIncubatorService,
        [AnimalType.EAGLES]: eaglesIncubatorService,
    };

    return useQuery(
        useAnimalBreedingDataQueryKey(animalType, dataType, address, options?.claimedNftsId?.join(',')),
        async () =>
            dataType === 'hatching'
                ? await animalIncubatorService[animalType].fetchHatchingAnimalParams(address)
                : await animalBreedingService[animalType].fetchBreedingAnimalsParams(address),
        {
            enabled: !!animalType,
            keepPreviousData: options.claimedNftsId && options.claimedNftsId.length > 0,
            placeholderData: () => {
                const queryData = queryClient.getQueryData(
                    useAnimalBreedingDataQueryKey(animalType, dataType, address, options?.claimedNftsId?.join(',')),
                );
                return queryData;
            },
        },
    );
};

export default useAnimalHatchBreedingData;
