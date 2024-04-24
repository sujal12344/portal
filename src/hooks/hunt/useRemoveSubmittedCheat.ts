import { useMutation, UseMutationResult } from 'react-query';

import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage } from '$/services/utils';

const useRemoveSubmittedCheat = (): UseMutationResult<void, unknown, { userAddress: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ userAddress }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.removeSubmittedCheat({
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

export default useRemoveSubmittedCheat;
