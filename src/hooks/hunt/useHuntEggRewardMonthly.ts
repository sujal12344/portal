import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { AdminHuntDailyCaughtEggsReward } from '$/types/duck';

const useHuntEggRewardMonthly = (): UseMutationResult<
    AdminHuntDailyCaughtEggsReward[],
    unknown,
    { from?: string; to?: string }
> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ from, to }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchHuntEggRewardsMonthly({
                from,
                to,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useHuntEggRewardMonthly;
