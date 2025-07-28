import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const usePayPlayerRewards = (): UseMutationResult<void, unknown, { userAddress: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ userAddress }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.payUserRewards({
                userAddress,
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

export default usePayPlayerRewards;
