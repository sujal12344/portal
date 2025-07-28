import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { AdminPlayerInfo } from '$/types/duck';

const useHuntPlayerInfo = (): UseMutationResult<AdminPlayerInfo, unknown, addressId | string> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation('duck-hunt-player-info', async (address: addressId | string) => {
        const { signature, timestamp } = await requireSignature();

        return duckHuntService.fetchHuntUserInfo({
            address,
            authSignature: { publicKey, signature, timestamp },
        });
    });
};

export default useHuntPlayerInfo;
