import { useQuery, UseQueryResult } from 'react-query';

import type BiMap from '$shared/structures/BiMap';

import breedingService from '$/services/api/breeding';
import useAuth from '$/hooks/useAuth';

export const activeBreedingListQueryKey = (userAddress: addressId): string[] => [
    'user',
    userAddress,
    'active-breeding-list',
];

const useActiveBreedingList = (): UseQueryResult<BiMap<txId, ducklingId>> => {
    const { userAddress } = useAuth();

    return useQuery(
        activeBreedingListQueryKey(userAddress),
        () => breedingService.fetchActiveBreedingList(userAddress),
        { staleTime: Infinity },
    );
};

export default useActiveBreedingList;
