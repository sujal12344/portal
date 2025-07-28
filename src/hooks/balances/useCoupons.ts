import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';

import useAuth from '$/hooks/useAuth';
import couponsService from '$/services/api/coupons';

export const couponsQueryKey = (address: addressId, lastProof = ''): string[] => ['coupons', address, lastProof];

const useCoupons = (lastProof?: string): UseQueryResult<integer> => {
    const { userAddress } = useAuth();

    return useQuery(
        couponsQueryKey(userAddress, lastProof),
        async () => couponsService.fetchAvailableCoupons(userAddress),
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useCoupons;
