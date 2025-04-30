import { useQuery, UseQueryResult } from 'react-query';

import type { BreedingMutantParams } from '$shared/types';

import mutantsBreedingService from '$/services/api/mutants-breeding';

export const breedingMutantsQueryKey = (address: addressId): string[] => ['breeding-mutants', address];

const useBreedingMutants = (address: addressId): UseQueryResult<BreedingMutantParams[]> =>
    useQuery(breedingMutantsQueryKey(address), async () => mutantsBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

export default useBreedingMutants;
