import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useRemoveSubmittedCheat = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ userAddress }: { userAddress: string }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.removeSubmittedCheat({
                userAddress,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useRemoveSubmittedCheat;
