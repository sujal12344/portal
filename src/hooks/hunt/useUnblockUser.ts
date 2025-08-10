import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

type UnblockUserParams = {
    userAddress: string;
    date: string;
};

const useUnblockUser = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ userAddress, date }: UnblockUserParams) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.unblockUser({
                userAddress,
                date,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useUnblockUser;
