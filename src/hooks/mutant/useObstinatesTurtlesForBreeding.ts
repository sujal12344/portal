import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { ITurtleDetailsLocked } from '$shared/types/turtles';

import turtlesService from '$/services/api/turtles';

export const obstinateTurtlesForBreedingQueryKey = (userAddress: addressId): string[] => [
    'turtles-obstinate-for-breeding',
    userAddress,
];

const useObstinateTurtlesForBreeding = (userAddress: addressId): UseQueryResult<ITurtleDetailsLocked[]> =>
    useQuery(
        obstinateTurtlesForBreedingQueryKey(userAddress),
        async () => {
            const turtles = await turtlesService.getReadyAnimals(userAddress, {
                getOnSale: true,
                getCanBreedStatus: true,
                getFarmingRewards: true,
                getAchievements: false,
            });

            const turtlesV2 = await Promise.all(
                turtles.map((turtle) => turtlesService.fetchOneTurtleDetailsV2(turtle.assetId)),
            );

            const filterObstinateTurtles = turtlesV2.filter(
                (turtle) =>
                    !turtle.onSale &&
                    !turtle.onFarming &&
                    turtle.canBreed &&
                    turtlesService.isLastGeneration(turtle.name),
            );
            return filterObstinateTurtles;
        },
        { staleTime: ONE_MINUTE },
    );

export default useObstinateTurtlesForBreeding;
