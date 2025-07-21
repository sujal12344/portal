import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';

export const checkLivenessQueryKey = (userAddress: addressId): string[] => ['hunt-check-liveness', userAddress];

function useCheckLiveness({ isLivenessVerificationEnabled }: { isLivenessVerificationEnabled: boolean }) {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: checkLivenessQueryKey(userAddress),
        queryFn: async () => duckHuntService.checkLiveness({ address: userAddress }),
        enabled: !!userAddress && isLivenessVerificationEnabled,
    });
}

export default useCheckLiveness;
