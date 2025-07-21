import { UseQueryResult, useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import useAuth from '$/hooks/useAuth';
import TurtlesFarmingService from '$/services/api/turtles-farming';

const farmingStatsQueryKey = (address: addressId): string[] => ['farming-stats-turtle', address];

const useTurtleFarmingStats = (): UseQueryResult<number> => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: farmingStatsQueryKey(userAddress),
        queryFn: async () => {
            const totalResponse = await TurtlesFarmingService.fetchDataByKeys([
                `${userAddress}_claimed`,
                'total_staked',
                `total_staked_${userAddress}`,
                'global_lastCheck_interest',
                `${userAddress}_lastCheck_interest`,
            ]);

            const currentInterest = totalResponse.find((entry) => entry.key === 'global_lastCheck_interest')?.value;
            const lastCheckInterest = totalResponse.find(
                (entry) => entry.key === `${userAddress}_lastCheck_interest`,
            )?.value;
            const stakedAmount = totalResponse.find((entry) => entry.key === `total_staked_${userAddress}`)?.value;
            const Scale = 100000000;
            const reward =
                lastCheckInterest && currentInterest && stakedAmount
                    ? (((currentInterest ? Number(currentInterest) : 0) -
                          (lastCheckInterest ? Number(lastCheckInterest) : 0)) *
                          (stakedAmount ? Number(stakedAmount) : 0)) /
                      Scale
                    : 0;
            return reward;
        },
        staleTime: ONE_MINUTE,
    });
};

export default useTurtleFarmingStats;
