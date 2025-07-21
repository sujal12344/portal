import { useQuery } from '@tanstack/react-query';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const breedingMutantsQueryKey = (address: addressId): string[] => ['breeding-mutants', address];

const useBreedingMutants = (address: addressId) =>
    useQuery({
        queryKey: breedingMutantsQueryKey(address),
        queryFn: async () => mutantsBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });

export default useBreedingMutants;
