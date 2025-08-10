import { useQuery } from '@tanstack/react-query';

import ducksService from '$/services/api/ducks';

export const ducksForDuckhouseQueryKey = (userAddress: addressId): string[] => ['ducks-for-duckhouse', userAddress];

const useDucksForDuckhouse = (userAddress: addressId) =>
    useQuery({
        queryKey: ducksForDuckhouseQueryKey(userAddress),
        queryFn: async () => ducksService.fetchUserPageDucksV2(userAddress, { unlocked: true, huntDetails: true }),
        staleTime: Infinity,
    });

export default useDucksForDuckhouse;
