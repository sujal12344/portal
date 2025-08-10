import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { PossibleAnimal } from '$shared/types/animals';
import type { WithRarityParams } from '$shared/types';

import productionService from '$/services/api/production';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import { uniqBy } from '$/utils/functional';

type TurtleWithRarity = PossibleAnimal & WithRarityParams;

const chanceToGetTurtleQueryKey = (firstTurtleName: string, secondTurtleName: string): string[] => [
    'chances-to-get-turtle-from',
    firstTurtleName,
    secondTurtleName,
];

const useChanceToGetTurtle = (firstTurtleName: string, secondTurtleName: string): UseQueryResult<TurtleWithRarity[]> =>
    useQuery<TurtleWithRarity[]>({
        queryKey: chanceToGetTurtleQueryKey(firstTurtleName, secondTurtleName),
        queryFn: async () => {
            const turtles = await turtlesBreedingService.getPossibleAnimals(firstTurtleName, secondTurtleName);
            const turtlesWithRarity = await productionService.addAnimalRarity(turtles);
            return uniqBy(({ genotype }) => genotype, turtlesWithRarity);
        },
        staleTime: Infinity,
    });

export default useChanceToGetTurtle;
