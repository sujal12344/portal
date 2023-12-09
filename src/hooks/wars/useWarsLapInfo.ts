import { useMutation, UseMutationResult } from 'react-query';
import { AdminPlayerInfo } from '$/types/duck';
import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import adminService from '$/services/api/admin/AdminService';

const useWarsLapInfo = (): UseMutationResult<any, unknown, string> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation('wars-lap-info', async (address: string) => {
        const { signature, timestamp } = await requireSignature();
        const auth = { signature, timestamp, publicKey };

        return adminService.getLapInfo(address, { authSignature: auth });
    });
};

export default useWarsLapInfo;
