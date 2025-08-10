import { uniqBy } from 'ramda';
import { useQuery } from '@tanstack/react-query';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const chanceToGetMutantQueryKey = (firstDuckName: string, secondTurtleName: string) =>
    ['chances-to-get-mutant-from', firstDuckName, secondTurtleName] as const;

const useChanceToGetMutant = (firstDuckName: string, secondTurtleName: string) =>
    useQuery({
        queryKey: chanceToGetMutantQueryKey(firstDuckName, secondTurtleName),
        queryFn: async () => {
            const possibleMutants = await mutantsBreedingService.getPossibleAnimals(firstDuckName, secondTurtleName);
            const uniqueMutants = uniqBy(({ genotype }) => genotype, possibleMutants);

            const newProbMutantList = mutantsBreedingService.addMutarionProb(uniqueMutants);
            const rarityMutantList = await mutantsBreedingService.addRarityMutants(newProbMutantList);

            return rarityMutantList;
        },
        staleTime: Infinity,
    });

export default useChanceToGetMutant;
