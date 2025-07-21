import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import adminService from '$/services/api/admin/AdminService';
import { showErrorMessage } from '$/services/utils';

const useCleanBabyDuck = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ assetId }: { assetId: string }) => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            return adminService.cleanDuckling(assetId, { authSignature: auth });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useCleanBabyDuck;
