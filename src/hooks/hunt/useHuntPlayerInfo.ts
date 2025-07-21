import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';

const useHuntPlayerInfo = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async (address: addressId | string) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchHuntUserInfo({
                address,
                authSignature: { publicKey, signature, timestamp },
            });
        },
    });
};

export default useHuntPlayerInfo;
