import { useQuery, type UseQueryResult } from 'react-query';

import type { IDuckDetails } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';

import ducksService from '$/services/api/ducks';

export const ducksForBreedingQueryKey = (userAddress: addressId): string[] => ['ducks-for-breeding', userAddress];

const useDucksForBreeding = (userAddress: addressId): UseQueryResult<IDuckDetails[]> =>
    useQuery(
        ducksForBreedingQueryKey(userAddress),
        async () => {
            const ducks = await ducksService.getReadyDucks(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return ducks.filter(
                (duck) => !duck.onSale && !duck.onFarming && duck.canBreed && !ducksService.isLastGeneration(duck.name),
            );
        },
        { staleTime: ONE_MINUTE },
    );

export default useDucksForBreeding;
