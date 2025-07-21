import { useQuery } from '@tanstack/react-query';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const breedingPriceMutantsQueryKey = (): string[] => ['breeding-price-mutants'];

const useBreedingPriceMutants = () =>
    useQuery({
        queryKey: breedingPriceMutantsQueryKey(),
        queryFn: async () => mutantsBreedingService.getMutantBreedingPrice(),
        staleTime: Infinity,
    });

export default useBreedingPriceMutants;
