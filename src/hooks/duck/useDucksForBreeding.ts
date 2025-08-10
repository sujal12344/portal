import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import ducksService from '$/services/api/ducks';

export const ducksForBreedingQueryKey = (userAddress: addressId): string[] => ['ducks-for-breeding', userAddress];

const useDucksForBreeding = (userAddress: addressId) =>
    useQuery({
        queryKey: ducksForBreedingQueryKey(userAddress),
        queryFn: async () => ducksService.fetchFreeAnimalsBreeding(userAddress),
        staleTime: ONE_MINUTE,
    });

export default useDucksForBreeding;
