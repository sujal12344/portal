import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import turtlesService from '$/services/api/turtles';

export const addressFarmPowerQueryKey = (userAddress: string): string[] => ['userTurtleFarmPower', userAddress];

const useAddressTurtleFarmPower = (userAddress: string) =>
    useQuery({
        queryKey: addressFarmPowerQueryKey(userAddress),
        queryFn: async () => turtlesService.turtleFarmingService.getAddressFarmPower(userAddress),
        staleTime: ONE_MINUTE,
    });

export default useAddressTurtleFarmPower;
