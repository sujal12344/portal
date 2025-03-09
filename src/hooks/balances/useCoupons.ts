import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';

import useAuth from '$/hooks/useAuth';
import couponsService from '$/services/api/coupons';

export const couponsQueryKey = (address: addressId): string[] => ['coupons', address];

const useCoupons = (): UseQueryResult<integer> => {
    const { userAddress } = useAuth();

    return useQuery(couponsQueryKey(userAddress), async () => couponsService.fetchAvailableCoupons(userAddress), {
        staleTime: ONE_MINUTE,
    });
};

export default useCoupons;
