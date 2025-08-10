import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

interface HuntEggRewardParams {
    date?: string;
}

export const huntEggRewardQueryKey = (params: HuntEggRewardParams): unknown[] => ['hunt-egg-reward', params];

const useHuntEggReward = (params: HuntEggRewardParams) => {
    const { requireSignature, publicKey } = useAuth();

    const queryResult = useQuery({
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
    });

    // Handling errors manually
    useEffect(() => {
        if (queryResult.error) {
            showErrorMessage(null, queryResult.error.message, queryResult.error);
        }
    }, [queryResult.error]);

    return queryResult;
};

export default useHuntEggReward;
