import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import adminService from '$/services/api/admin/AdminService';
import { showErrorMessage } from '$/services/utils';

const useCleanBabyDuck = (): UseMutationResult<void, unknown, { assetId: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ assetId }) => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            return adminService.cleanDuckling(assetId, { authSignature: auth });
        },
        {
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useCleanBabyDuck;
