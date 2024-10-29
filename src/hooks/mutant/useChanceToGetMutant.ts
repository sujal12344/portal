import { uniqBy } from 'ramda';
import { useQuery, type UseQueryResult } from 'react-query';

import type { WithRarityParams } from '$shared/types';
import { PossibleMutant } from '$shared/types/mutants';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const chanceToGetMutantQueryKey = (firstDuckName: string, secondTurtleName: string): string[] => [
    'chances-to-get-mutant-from',
    firstDuckName,
    secondTurtleName,
];

const useChanceToGetMutant = (
    firstDuckName: string,
    secondTurtleName: string,
): UseQueryResult<Array<PossibleMutant & WithRarityParams>> =>
    useQuery(
        chanceToGetMutantQueryKey(firstDuckName, secondTurtleName),
        async () => {
            const possibleMutants = await mutantsBreedingService.getPossibleAnimals(firstDuckName, secondTurtleName);
            const uniqueMutants = uniqBy(({ genotype }) => genotype, possibleMutants);

            const newProbMutantList = mutantsBreedingService.addMutarionProb(uniqueMutants);
            const rarityMutantList = await mutantsBreedingService.addRarityMutants(newProbMutantList);

            return rarityMutantList;
        },
        { staleTime: Infinity },
    );

export default useChanceToGetMutant;
