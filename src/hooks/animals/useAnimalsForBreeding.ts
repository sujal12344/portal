import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';
import type { ITurtlesDetails } from '$shared/types';

import turtlesService from '$/services/api/turtles';

export const turtlesForBreedingQueryKey = (userAddress: addressId): string[] => ['turtles-for-breeding', userAddress];

export const useTurtlesForBreeding = (userAddress: addressId): UseQueryResult<ITurtlesDetails[]> =>
    useQuery({
        queryKey: turtlesForBreedingQueryKey(userAddress),
        queryFn: async () => {
            const turtles = await turtlesService.getReadyAnimals(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            return turtles.filter(
                (turtle) =>
                    !turtle.onSale &&
                    !turtle.onFarming &&
                    turtle.canBreed &&
                    !turtlesService.isLastGeneration(turtle.name),
            );
        },
        staleTime: ONE_MINUTE,
    });
