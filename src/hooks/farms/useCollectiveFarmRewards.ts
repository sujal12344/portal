import { useQuery, UseQueryResult } from 'react-query';

import type { ICollectiveFarmReward } from '$shared/types';

import collectiveFarmsService from '$/services/api/collective-farm';
import useAuth from '../useAuth';

const collectiveFarmRewardsQueryKey = (): string[] => ['collective-farms-rewards'];

const useCollectiveFarmRewards = (): UseQueryResult<ICollectiveFarmReward[]> => {
    const { userAddress } = useAuth();

    return useQuery(
        collectiveFarmRewardsQueryKey(),
        async () => collectiveFarmsService.getCollectiveFarmRewards(userAddress),
        {
            staleTime: Infinity,
        },
    );
};

export default useCollectiveFarmRewards;
