import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { AdminHuntDailyCaughtEggsReward } from '$/types/duck';

const useHuntEggRewardMonthly = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ from, to }: { from?: string; to?: string }): Promise<AdminHuntDailyCaughtEggsReward[]> => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchHuntEggRewardsMonthly({
                from,
                to,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useHuntEggRewardMonthly;
