import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import ducksService from '$/services/api/ducks';

export const ducksForBreedingQueryKey = (userAddress: addressId): string[] => ['ducks-for-breeding', userAddress];

const useDucksForBreeding = (userAddress: addressId): UseQueryResult<IDuckDetailsV2[]> =>
    useQuery(
        ducksForBreedingQueryKey(userAddress),
        () => {
            return ducksService.fetchFreeDucksBreeding(userAddress);
        },
        { staleTime: ONE_MINUTE },
    );

export default useDucksForBreeding;
