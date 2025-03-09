import { useQuery, UseQueryResult } from 'react-query';

import type { HatchingTurtlesParams } from '$shared/types';

import turtlesBreedingService from '$/services/api/turtles-breeding';

export const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

//TODO: Can this not be removed in favor for the src/hooks/animals/useBreedingTurtles?
const useBreedingTurtles = (address: addressId): UseQueryResult<HatchingTurtlesParams[]> =>
    useQuery(breedingTurtlesQueryKey(address), async () => turtlesBreedingService.fetchBreedingAnimalsParams(address), {
        staleTime: Infinity,
    });

export default useBreedingTurtles;
