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

const serviceMap = {
    [AnimalType.DUCKS]: ducksService,
    [AnimalType.TURTLES]: turtlesService,
    [AnimalType.CANINES]: caninesService,
    [AnimalType.FELINES]: felinesService,
    [AnimalType.EAGLES]: eaglesService,
};

const useFetchAnimalsToBreeding = (
    animalType: AnimalType,
    address: string,
    claimedNftsId: string[] = [],
): UseQueryResult<Array<IDuckDetailsV2 | ITurtleDetailsV2 | IAnimalDetailsV2> | null> => {
    const isMutantCanineEnabled = useFeatureFlag('MUTANT_CANINE_ENABLED');
    const isMutantFelineEnabled = useFeatureFlag('MUTANT_FELINE_ENABLED');
    const isMutantEagleEnabled = useFeatureFlag('MUTANT_EAGLE_ENABLED');

    return useQuery({
        queryKey: ['animal-to-breeding-query-key', animalType, claimedNftsId?.join(',')],
        queryFn: async () => {
            if (animalType === AnimalType.MUTANTS) {
                const promises = [
                    ducksService.fetchFreeAnimalsBreeding(address, 'O'),
                    turtlesService.fetchFreeAnimalsBreeding(address, 'O'),
                    isMutantCanineEnabled ? caninesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
                    isMutantFelineEnabled ? felinesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
                    isMutantEagleEnabled ? eaglesService.fetchFreeAnimalsBreeding(address, 'O') : Promise.resolve([]),
                ];
                const results = await Promise.all(promises);
                return results
                    .flat()
                    .filter((animal) => animal.genotype.endsWith('O'))
                    .sort((a, b) => a.type.localeCompare(b.type));
            }

            const service = serviceMap[animalType];
            const animals = await service.fetchFreeAnimalsBreeding(address);
            return animals.filter((animal) => !animal.genotype.endsWith('O'));
        },
        staleTime: Infinity,
    });
};

export default useFetchAnimalsToBreeding;
