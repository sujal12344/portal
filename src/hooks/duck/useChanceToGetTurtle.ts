import { useQuery, type UseQueryResult } from 'react-query';

import { PossibleAnimal } from '$shared/types/animals';
import type { WithFarmPowerParams } from '$shared/types/turtles';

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
): UseQueryResult<Array<PossibleAnimal & WithFarmPowerParams>> =>
    useQuery(
        chanceToGetTurtleQueryKey(firstTurtleName, secondTurtleName),
        async () =>
            uniqBy(
                ({ genotype }) => genotype,
                await turtlesBreedingService
                    .getPossibleAnimals(firstTurtleName, secondTurtleName)
                    .then((turtles) => productionService.addAnimalRarity(turtles)), // TODO: turtles
            ),
        { staleTime: Infinity },
    );

export default useChanceToGetTurtle;
