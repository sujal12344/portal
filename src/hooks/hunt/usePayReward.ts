/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const usePayReward = (): UseMutationResult<any, unknown, { huntEggRewardId: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ huntEggRewardId }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.payReward({
                huntEggRewardId,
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

export default usePayReward;
