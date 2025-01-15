import turtlesFarmingService from '$/services/api/turtles-farming';
import { ONE_HOUR, ONE_SECOND } from '$shared/constants';
import { useQuery, UseQueryResult } from 'react-query';

export type TurtleStatsProps = { globalFarmingPower: number; totalFarmingPower: number };

const useTurtleStatsDataQueryKey = (userAddress: string) => ['turtle-stats-data', userAddress];

const useTurtleStatsData = (userAddress: string): UseQueryResult<TurtleStatsProps> => {
    return useQuery(
        useTurtleStatsDataQueryKey(userAddress),
        async () => {
            const [globalFarmingPower, totalFarmingPower] = await Promise.all([
                turtlesFarmingService.fetchFarmingGlobals().then((data) => data.globalFarmingPower),
                turtlesFarmingService.getAddressFarmPower(userAddress),
            ]);

            return { globalFarmingPower, totalFarmingPower };
        },
        {
            staleTime: ONE_HOUR,
            placeholderData: { globalFarmingPower: 0, totalFarmingPower: 0 },
        },
    );
};

export default useTurtleStatsData;
