import { useQuery, type UseQueryResult } from 'react-query';

import type { PossibleTurtle, WithRarityParams } from '$shared/types';

import productionService from '$/services/api/production';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import { uniqBy } from '$/utils/functional';

export const chanceToGetTurtleQueryKey = (firstTurtleName: string, secondTurtleName: string): string[] => [
    'chances-to-get-turtle-from',
    firstTurtleName,
    secondTurtleName,
];

const useChanceToGetTurtle = (
    firstTurtleName: string,
    secondTurtleName: string,
): UseQueryResult<Array<PossibleTurtle & WithRarityParams>> =>
    useQuery(
        chanceToGetTurtleQueryKey(firstTurtleName, secondTurtleName),
        async () =>
            uniqBy(
                ({ genotype }) => genotype,
                await turtlesBreedingService
                    .getPossibleTurtles(firstTurtleName, secondTurtleName)
                    .then((turtles) => productionService.addTurtleRarity(turtles)), // TODO: turtles
            ),
        { staleTime: Infinity },
    );

export default useChanceToGetTurtle;
