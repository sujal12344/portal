import { useQuery } from '@tanstack/react-query';

import incubatorService from '$/services/api/incubator';

export const hatchingDucksQueryKey = (address: addressId): string[] => ['hatching-ducks', address];

const useHatchingDucks = (address: addressId) =>
    useQuery({
        queryKey: hatchingDucksQueryKey(address),
        queryFn: async () => incubatorService.fetchHatchingAnimalParams(address),
        staleTime: Infinity,
    });

export default useHatchingDucks;
