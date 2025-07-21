import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

interface CaughtEggsByPeriodParams {
    userAddressOrDeviceId?: addressId | string;
    from?: string;
    to?: string;
}

export const caughtEggsByPeriodQueryKey = (params: CaughtEggsByPeriodParams): unknown[] => [
    'cauth-eggs-by-period',
    params,
];

const useCaughtEggsByPeriod = (params: CaughtEggsByPeriodParams) => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery({
        queryKey: caughtEggsByPeriodQueryKey(params),
        queryFn: async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggsByPeriod({
                ...params,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        enabled: !!publicKey,
        refetchOnMount: false,
        throwOnError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
            return false;
        },
    });
};

export default useCaughtEggsByPeriod;
