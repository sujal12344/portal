import { useQuery, UseQueryResult } from 'react-query';

import type { HatchingTurtlesParams } from '$shared/types';

import turtlesBreedingService from '$/services/api/turtles-breeding';

export const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

const useBreedingTurtles = (address: addressId): UseQueryResult<HatchingTurtlesParams[]> =>
    useQuery(breedingTurtlesQueryKey(address), () => turtlesBreedingService.fetchBreedingTurtlesParams(address), {
        staleTime: Infinity,
    });

export default useBreedingTurtles;
