import { useQuery, type UseQueryResult } from 'react-query';

import type { IDuckDetails } from '$shared/types';

import ducksService from '$/services/api/ducks';

export const ducksForDuckhouseQueryKey = (userAddress: addressId): string[] => ['ducks-for-duckhouse', userAddress];

const useDucksForDuckhouse = (userAddress: addressId): UseQueryResult<IDuckDetails[]> =>
    useQuery(
        ducksForDuckhouseQueryKey(userAddress),
        async () => {
            const ducks = await ducksService.getReadyDucks(userAddress, { getOnSale: false, getAchievements: false });

            return ducks.filter(({ onFarming }) => !onFarming);
        },
        { staleTime: Infinity },
    );

export default useDucksForDuckhouse;
