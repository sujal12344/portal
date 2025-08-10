import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { WithRarityParams } from '$shared/types';
import { PossibleAnimal } from '$shared/types/animals';

import breedingService from '$/services/api/breeding';
import productionService from '$/services/api/production';
import { uniqBy } from '$/utils/functional';

const chanceToGetDuckQueryKey = (firstDuckName: string, secondDuckName: string): string[] => [
    'chances-to-get-duck-from',
    firstDuckName,
    secondDuckName,
];

const useChanceToGetDuck = (
    firstDuckName: string,
    secondDuckName: string,
): UseQueryResult<Array<PossibleAnimal & WithRarityParams>, Error> =>
    useQuery({
        queryKey: chanceToGetDuckQueryKey(firstDuckName, secondDuckName),
        queryFn: async () => {
            const ducks = await breedingService.getPossibleAnimals(firstDuckName, secondDuckName);
            const ducksWithRarity = await productionService.addRarityClean(ducks, { newDucks: true });
            return uniqBy(({ genotype }) => genotype, ducksWithRarity) as Array<PossibleAnimal & WithRarityParams>;
        },
        staleTime: Infinity,
    });

export default useChanceToGetDuck;
