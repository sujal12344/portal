import { useQuery } from '@tanstack/react-query';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const breedingPriceMutantsQueryKey = () => ['breeding-price-mutants'] as const;

const useBreedingPriceMutants = () =>
    useQuery({
        queryKey: breedingPriceMutantsQueryKey(),
        queryFn: async () => mutantsBreedingService.getMutantBreedingPrice(),
        staleTime: Infinity,
    });

export default useBreedingPriceMutants;
