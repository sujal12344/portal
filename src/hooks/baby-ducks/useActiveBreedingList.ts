import { useQuery, UseQueryResult } from '@tanstack/react-query';

import type BiMap from '$shared/structures/BiMap';

import useAuth from '$/hooks/useAuth';
import breedingService from '$/services/api/breeding';

export const activeBreedingListQueryKey = (userAddress: addressId): string[] => [
    'user',
    userAddress,
    'active-breeding-list',
];

const useActiveBreedingList = (): UseQueryResult<BiMap<txId, ducklingId>> => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: activeBreedingListQueryKey(userAddress),
        queryFn: async () => breedingService.fetchActiveBreedingList(userAddress),
        staleTime: Infinity,
    });
};

export default useActiveBreedingList;
