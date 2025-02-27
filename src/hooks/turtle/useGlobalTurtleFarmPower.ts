import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { IFarmingGlobals } from '$shared/types';

import turtlesService from '$/services/api/turtles';

export const globalFarmPowerQueryKey = (): string => 'GlobalTurtleFarmPower';

const useGlobalTurtleFarmPower = (): UseQueryResult<IFarmingGlobals> =>
    useQuery<IFarmingGlobals>(
        globalFarmPowerQueryKey(),
        async () => turtlesService.turtleFarmingService.fetchFarmingGlobals(),
        {
            staleTime: ONE_MINUTE,
        },
    );

export default useGlobalTurtleFarmPower;
