import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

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

    const queryResult = useQuery({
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
        refetchOnMount: false,
        staleTime: Infinity,
        enabled: !!publicKey && !!userAddressOrDeviceId,
    });

    // Handling errors manually
    useEffect(() => {
        if (queryResult.error) {
            showErrorMessage(null, queryResult.error.message, queryResult.error);
        }
    }, [queryResult.error]);

    return queryResult;
};

export default useCaughtEggs;
