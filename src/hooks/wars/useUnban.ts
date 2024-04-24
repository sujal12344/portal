import { useMutation, UseMutationResult } from 'react-query';

import adminService from '$/services/api/admin/AdminService';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage } from '$/services/utils';

const useUnban = (): UseMutationResult<void, unknown, { userAddress: string; gameId: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ userAddress, gameId }) => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            return adminService.unban(userAddress, gameId, { authSignature: auth });
        },
        {
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useUnban;
