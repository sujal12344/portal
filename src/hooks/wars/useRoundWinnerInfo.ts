import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import adminService from '$/services/api/admin/AdminService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const useWarsLapInfo = (): UseMutationResult<any, unknown, string> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation('wars-round-winner', async (winner: string) => {
        const { signature, timestamp } = await requireSignature();
        const auth = { signature, timestamp, publicKey };

        return adminService.getRoundsByWinner(winner, { authSignature: auth });
    });
};

export default useWarsLapInfo;
