import { useQuery } from '@tanstack/react-query';

import turtlesBreedingService from '$/services/api/turtles-breeding';

export const breedingTurtlesQueryKey = (address: addressId): string[] => ['breeding-turtles', address];

//TODO: Can this not be removed in favor for the src/hooks/animals/useBreedingTurtles?
const useBreedingTurtles = (address: addressId) =>
    useQuery({
        queryKey: breedingTurtlesQueryKey(address),
        queryFn: async () => turtlesBreedingService.fetchBreedingAnimalsParams(address),
        staleTime: Infinity,
    });

export default useBreedingTurtles;
