import { useQuery, type UseQueryResult } from 'react-query';

import type { PossibleDuck, WithRarityParams } from '$shared/types';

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
): UseQueryResult<Array<PossibleDuck & WithRarityParams>> =>
    useQuery(
        chanceToGetDuckQueryKey(firstDuckName, secondDuckName),
        async () =>
            uniqBy(
                ({ genotype }) => genotype,
                await breedingService
                    .getPossibleDucks(firstDuckName, secondDuckName)
                    .then((ducks) => productionService.addRarityClean(ducks, { newDucks: true })),
            ),
        { staleTime: Infinity },
    );
export default useChanceToGetDuck;
