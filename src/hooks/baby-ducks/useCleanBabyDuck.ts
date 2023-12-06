import { useMutation, UseMutationResult } from 'react-query';

import adminService from '$/services/api/admin/AdminService';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage } from '$/services/utils';

const useCleanBabyDuck = (): UseMutationResult<void, unknown, { assetId: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ assetId }) => {
            const { signature, timestamp } = await requireSignature();

            return adminService.cleanDuckling(assetId, {
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            onError: (e: any) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useCleanBabyDuck;
