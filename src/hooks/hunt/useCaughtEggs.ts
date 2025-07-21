import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const caughtEggsByPeriodQueryKey = ({
    from = 'from',
    to = 'to',
    userAddressOrDeviceId = 'userAddressOrDeviceId',
}: {
    from?: string;
    to?: string;
    userAddressOrDeviceId?: addressId | string;
}): unknown[] => ['caught-eggs-by-period', { from, to, userAddressOrDeviceId }];

const useCaughtEggs = ({
    from,
    to,
    userAddressOrDeviceId,
}: {
    from?: string;
    to?: string;
    userAddressOrDeviceId?: addressId | string;
}) => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery({
        queryKey: caughtEggsByPeriodQueryKey({ from, to, userAddressOrDeviceId }),
        queryFn: async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggs({
                from,
                to,
                userAddressOrDeviceId,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        throwOnError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
            return false;
        },
        refetchOnMount: false,
        staleTime: Infinity,
        enabled: !!publicKey && !!userAddressOrDeviceId,
    });
};

export default useCaughtEggs;
