import { useQuery, UseQueryResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import type { AdminHuntDailyCaughtEggsReward } from '$/types/duck';

interface HuntEggRewardParams {
    date?: string;
}

export const huntEggRewardQueryKey = (params: HuntEggRewardParams): unknown[] => ['hunt-egg-reward', params];

const useHuntEggReward = (params: HuntEggRewardParams): UseQueryResult<AdminHuntDailyCaughtEggsReward> => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery(
        huntEggRewardQueryKey(params),
        async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchHuntEggRewards({
                ...params,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            enabled: !!publicKey,
            refetchOnMount: true,
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useHuntEggReward;
