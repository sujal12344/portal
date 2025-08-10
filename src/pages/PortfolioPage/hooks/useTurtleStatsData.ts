import turtlesFarmingService from '$/services/api/turtles-farming';
import { ONE_HOUR } from '$shared/constants';
import { useQuery } from '@tanstack/react-query';

const useTurtleStatsDataQueryKey = (userAddress: string) => ['turtle-stats-data', userAddress];

const useTurtleStatsData = (userAddress: string) => {
    return useQuery({
        queryKey: useTurtleStatsDataQueryKey(userAddress),
        queryFn: async () => {
            const [globalFarmingPower, totalFarmingPower] = await Promise.all([
                turtlesFarmingService.fetchFarmingGlobals().then((data) => data.globalFarmingPower as number),
                turtlesFarmingService.getAddressFarmPower(userAddress),
            ]);
            return { globalFarmingPower, totalFarmingPower };
        },
        staleTime: ONE_HOUR,
        // Provide a placeholderData with the correct type for globalFarmingPower
        placeholderData: { globalFarmingPower: 0, totalFarmingPower: 0 },
    });
};

export default useTurtleStatsData;
