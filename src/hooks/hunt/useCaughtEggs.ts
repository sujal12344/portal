import { useQuery, UseQueryResult } from 'react-query';

import { AdminEgg } from '$shared/types';

import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';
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
}): UseQueryResult<{ eggs: AdminEgg[]; next: string; prev: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery(
        caughtEggsByPeriodQueryKey({ from, to, userAddressOrDeviceId }),
        async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggs({
                from,
                to,
                userAddressOrDeviceId,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
            refetchOnMount: false,
            staleTime: Infinity,
            enabled: !!publicKey && !!userAddressOrDeviceId,
        },
    );
};

export default useCaughtEggs;
