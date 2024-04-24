import dayjs from 'dayjs';
import { useLocation } from 'react-router-dom';
import { useMutation, UseMutationResult } from 'react-query';

import { DATE } from '$/constants';
import { showErrorMessage } from '$/services/utils';
import adminService from '$/services/api/admin/AdminService';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { caughtEggsByPeriodQueryKey } from '$/hooks/hunt/useCaughtEggsByPeriod';

const useToggleAddressTrust = (
    address: addressId,
    {
        trustworthy,
    }: {
        trustworthy: boolean;
    },
): UseMutationResult => {
    const { requireSignature, publicKey } = useAuth();
    const { search } = useLocation();
    const invalidateQueryCache = useInvalidateQueryCache();

    return useMutation(
        async () => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            return trustworthy
                ? adminService.trustAddress(address, { authSignature: auth })
                : adminService.disTrustAddress(address, { authSignature: auth });
        },
        {
            onSuccess: async () => {
                const searchParams = new URLSearchParams(search);
                const date = searchParams.getAll('date')[0];
                const addressId = searchParams.getAll('addressId')[0];
                const deviceId = searchParams.getAll('deviceId')[0];

                await invalidateQueryCache(
                    caughtEggsByPeriodQueryKey({
                        userAddressOrDeviceId: addressId ?? deviceId,
                        from: date,
                        to: dayjs(date).add(1, 'day').format(DATE),
                    }),
                );
            },
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useToggleAddressTrust;
