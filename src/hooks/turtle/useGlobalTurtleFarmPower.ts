import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

export const globalFarmPowerQueryKey = (): string => 'GlobalTurtleFarmPower';

const useGlobalTurtleFarmPower = () =>
    useQuery({
        queryKey: [globalFarmPowerQueryKey()],
        queryFn: async () => turtlesService.turtleFarmingService.fetchFarmingGlobals(),
        staleTime: ONE_MINUTE,
    });

export default useGlobalTurtleFarmPower;
