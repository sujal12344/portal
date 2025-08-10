import { useQuery } from '@tanstack/react-query';

import collectiveFarmsService from '$/services/api/collective-farm';
import useAuth from '../useAuth';

const collectiveFarmRewardsQueryKey = (): string[] => ['collective-farms-rewards'];

const useCollectiveFarmRewards = () => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: collectiveFarmRewardsQueryKey(),
        queryFn: async () => collectiveFarmsService.getCollectiveFarmRewards(userAddress),
        staleTime: Infinity,
    });
};

export default useCollectiveFarmRewards;
