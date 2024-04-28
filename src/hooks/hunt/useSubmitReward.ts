/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, UseMutationResult } from 'react-query';

import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage } from '$/services/utils';

const useSubmitReward = (): UseMutationResult<any, unknown, { date: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ date }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.submitReward({
                date,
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

export default useSubmitReward;
