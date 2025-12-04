import { AnimalType, HatchingAnimalsParamsNew } from '$shared/types/animals';
import { BreedingMutantParams } from '$shared/types';
import useAuth from '$/hooks/useAuth';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import eaglesBreedingService from '$/services/api/eagles-breeding';
import bullsBreedingService from '$/services/api/bulls-breeding';
import felineBreedingService from '$/services/api/feline-breeding';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import breedingService from '$/services/api/breeding';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import caninesIncubatorService from '$/services/api/canines-incubator';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import bullsIncubatorService from '$/services/api/bulls-incubator';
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
    } = {},
) => {
    const { userAddress: address } = useAuth();

    const animalBreedingService = {
        [AnimalType.DUCKS]: breedingService,
        [AnimalType.TURTLES]: turtlesBreedingService,
        [AnimalType.CANINES]: caninesBreedingService,
        [AnimalType.FELINES]: felineBreedingService,
        [AnimalType.EAGLES]: eaglesBreedingService,
        [AnimalType.BULLS]: bullsBreedingService,
        [AnimalType.MUTANTS]: mutantsBreedingService,
    };

    const animalIncubatorService: { [key: string]: AllAnimalIncubatorServices } = {
        [AnimalType.DUCKS]: incubatorService,
        [AnimalType.TURTLES]: turtlesIncubatorService,
        [AnimalType.CANINES]: caninesIncubatorService,
        [AnimalType.FELINES]: felinesIncubatorService,
        [AnimalType.EAGLES]: eaglesIncubatorService,
        [AnimalType.BULLS]: bullsIncubatorService,
    };

    return useQuery({
        queryKey: useAnimalBreedingDataQueryKey(
            animalType,
            dataType,
            address,
            options?.claimedNftsId && Array.isArray(options.claimedNftsId) ? options.claimedNftsId.join(',') : '',
        ),
        queryFn: async () => {
            if (dataType === 'hatching') {
                const result = await animalIncubatorService[animalType].fetchHatchingAnimalParams(address);
                return result as HatchingAnimalsParamsNew[];
            } else {
                const result = await animalBreedingService[animalType].fetchBreedingAnimalsParams(address);
                return result as BreedingMutantParams[];
            }
        },
        enabled: !!animalType && !!address,
        placeholderData: options.claimedNftsId?.length ? keepPreviousData : undefined,
    });
};

export default useAnimalHatchBreedingData;
