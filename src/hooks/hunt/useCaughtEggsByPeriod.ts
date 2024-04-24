import { useQuery, UseQueryResult } from 'react-query';

import type { AdminUserWithEggs } from '$/types/duck';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';

interface CaughtEggsByPeriodParams {
    userAddressOrDeviceId?: addressId | string;
    from?: string;
    to?: string;
}

export const caughtEggsByPeriodQueryKey = (params: CaughtEggsByPeriodParams): unknown[] => [
    'cauth-eggs-by-period',
    params,
];

const useCaughtEggsByPeriod = (params: CaughtEggsByPeriodParams): UseQueryResult<AdminUserWithEggs[]> => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery(
        caughtEggsByPeriodQueryKey(params),
        async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggsByPeriod({
                ...params,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            enabled: !!publicKey,
            refetchOnMount: false,
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useCaughtEggsByPeriod;
