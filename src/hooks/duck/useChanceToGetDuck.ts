import { useQuery, type UseQueryResult } from 'react-query';

import type { WithRarityParams } from '$shared/types';
import { PossibleAnimal } from '$shared/types/animals';

import productionService from '$/services/api/production';
import breedingService from '$/services/api/breeding';
import { uniqBy } from '$/utils/functional';

export const chanceToGetDuckQueryKey = (firstDuckName: string, secondDuckName: string): string[] => [
    'chances-to-get-duck-from',
    firstDuckName,
    secondDuckName,
];

const useChanceToGetDuck = (
    firstDuckName: string,
    secondDuckName: string,
): UseQueryResult<Array<PossibleAnimal & WithRarityParams>> =>
    useQuery(
        chanceToGetDuckQueryKey(firstDuckName, secondDuckName),
        async () =>
            uniqBy(
                ({ genotype }) => genotype,
                await breedingService
                    .getPossibleAnimals(firstDuckName, secondDuckName)
                    .then((ducks) => productionService.addRarityClean(ducks, { newDucks: true })),
            ),
        { staleTime: Infinity },
    );
export default useChanceToGetDuck;
