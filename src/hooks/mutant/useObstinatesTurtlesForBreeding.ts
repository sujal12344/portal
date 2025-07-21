import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

export const obstinateTurtlesForBreedingQueryKey = (userAddress: addressId): string[] => [
    'turtles-obstinate-for-breeding',
    userAddress,
];

const useObstinateTurtlesForBreeding = (userAddress: addressId) =>
    useQuery({
        queryKey: obstinateTurtlesForBreedingQueryKey(userAddress),
        queryFn: async () => {
            const turtles = await turtlesService.fetchUserPageTurtleV2(userAddress);

            const filterObstinateTurtles = turtles.filter(
                (turtle) =>
                    !turtle.onSale &&
                    !turtle.onFarming &&
                    turtle.canBreed &&
                    turtlesService.isLastGeneration(turtle.name),
            );
            return filterObstinateTurtles;
        },
        staleTime: ONE_MINUTE,
    });

export default useObstinateTurtlesForBreeding;
