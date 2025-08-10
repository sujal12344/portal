import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import useAuth from '$/hooks/useAuth';
import couponsService from '$/services/api/coupons';

export const couponsQueryKey = (address: addressId, lastProof = ''): string[] => ['coupons', address, lastProof];

const useCoupons = (lastProof?: string): UseQueryResult<integer> => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: couponsQueryKey(userAddress, lastProof),
        queryFn: async () => couponsService.fetchAvailableCoupons(userAddress),
        staleTime: ONE_MINUTE,
    });
};

export default useCoupons;
