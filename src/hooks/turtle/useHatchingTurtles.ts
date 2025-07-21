import { useQuery } from '@tanstack/react-query';

import turtlesIncubatorService from '$/services/api/turtles-incubator';

export const hatchingTurtlesQueryKey = (address: addressId): string[] => ['hatching-turtles', address];

const useHatchingTurtles = (address: addressId) =>
    useQuery({
        queryKey: hatchingTurtlesQueryKey(address),
        queryFn: async () => turtlesIncubatorService.fetchHatchingAnimalParams(address),
        staleTime: Infinity,
    });

export default useHatchingTurtles;
