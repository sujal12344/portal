import { useQuery, UseQueryResult } from 'react-query';

import { IMuntantBreedingPrice } from '$shared/types/mutants';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const breedingPriceMutantsQueryKey = (): string[] => ['breeding-price-mutants'];

const useBreedingPriceMutants = (): UseQueryResult<IMuntantBreedingPrice> =>
    useQuery(breedingPriceMutantsQueryKey(), async () => mutantsBreedingService.getMutantBreedingPrice(), {
        staleTime: Infinity,
    });

export default useBreedingPriceMutants;
