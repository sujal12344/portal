import dayjs from 'dayjs';
import { useMutation, UseMutationResult } from 'react-query';
import { useLocation } from 'react-router-dom';

import { DATE } from '$/constants';
import { caughtEggsByPeriodQueryKey } from '$/hooks/hunt/useCaughtEggsByPeriod';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import adminService from '$/services/api/admin/AdminService';
import { showErrorMessage } from '$/services/utils';

const useToggleReferrerAddressTrust = (
    address: addressId | null,
    {
        trustworthy,
    }: {
        trustworthy: boolean;
    },
): UseMutationResult | null => {
    const { requireSignature, publicKey } = useAuth();
    const { search } = useLocation();
    const invalidateQueryCache = useInvalidateQueryCache();

    return useMutation(
        async () => {
            const { signature, timestamp } = await requireSignature();
            const auth = { signature, timestamp, publicKey };

            if (!address) return null;
            return trustworthy
                ? adminService.trustedReferrerAddress(address, { authSignature: auth })
                : adminService.disTrustReferrerAddress(address, { authSignature: auth });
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

export default useToggleReferrerAddressTrust;
