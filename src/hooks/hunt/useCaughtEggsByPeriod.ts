import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { useTranslation } from 'react-i18next';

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
    const { t } = useTranslation('AdminPages');

    const queryResult = useQuery({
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
    });

    // Handling errors manually
    useEffect(() => {
        if (queryResult.error) {
            showErrorMessage(t, queryResult.error.message, queryResult.error);
        }
    }, [queryResult.error, t]);

    return queryResult;
};

export default useCaughtEggsByPeriod;
