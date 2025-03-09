import { useQuery, UseQueryResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { LivenessCheck } from '$/types/hunt';

export const checkLivenessQueryKey = (userAddress: addressId): string[] => ['hunt-check-liveness', userAddress];

function useCheckLiveness({
    isLivenessVerificationEnabled,
}: {
    isLivenessVerificationEnabled: boolean;
}): UseQueryResult<LivenessCheck> {
    const { userAddress } = useAuth();

    return useQuery(
        checkLivenessQueryKey(userAddress),
        async () => duckHuntService.checkLiveness({ address: userAddress }),
        {
            enabled: !!userAddress && isLivenessVerificationEnabled,
        },
    );
}

export default useCheckLiveness;
