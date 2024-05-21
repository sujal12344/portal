import { useQuery, type UseQueryResult } from 'react-query';

import { IDuckDetailsV2 } from '$shared/types/ducks';

import ducksService from '$/services/api/ducks';

export const ducksForDuckhouseQueryKey = (userAddress: addressId): string[] => ['ducks-for-duckhouse', userAddress];

const useDucksForDuckhouse = (userAddress: addressId): UseQueryResult<IDuckDetailsV2[]> =>
    useQuery(
        ducksForDuckhouseQueryKey(userAddress),
        async () => {
            return ducksService.fetchFreeDucks(userAddress);
        },
        { staleTime: Infinity },
    );

export default useDucksForDuckhouse;
