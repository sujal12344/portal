import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

interface HuntEggRewardParams {
    date?: string;
}

export const huntEggRewardQueryKey = (params: HuntEggRewardParams): unknown[] => ['hunt-egg-reward', params];

const useHuntEggReward = (params: HuntEggRewardParams) => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery({
        queryKey: huntEggRewardQueryKey(params),
        queryFn: async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchHuntEggRewards({
                ...params,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        enabled: !!publicKey,
        refetchOnMount: true,
        throwOnError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
            return false;
        },
    });
};

export default useHuntEggReward;
