import { useQuery, type UseQueryResult } from 'react-query';

import type { ITurtlesDetails } from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

export const turtlesForBreedingQueryKey = (userAddress: addressId): string[] => ['turtles-for-breeding', userAddress];

const useTurtlesForBreeding = (userAddress: addressId): UseQueryResult<ITurtlesDetails[]> =>
    useQuery(
        turtlesForBreedingQueryKey(userAddress),
        async () => {
            const turtles = await turtlesService.getReadyTurtles(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return turtles.filter(
                (duck) =>
                    !duck.onSale && !duck.onFarming && duck.canBreed && !turtlesService.isLastGeneration(duck.name),
            );
        },
        { staleTime: ONE_MINUTE },
    );

export default useTurtlesForBreeding;
