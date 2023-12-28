import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import rebirthService from '$/services/api/rebirth';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

export const rebirthPriceQueryKey = (): string[] => ['rebirth-price'];

const useRebirthPrice = (): eggint => {
    const { data: rebirthPrice } = useQuery(rebirthPriceQueryKey(), () => rebirthService.getRebirthPrice(), {
        staleTime: Infinity,
    });

    return useDiscountedPrice(rebirthPrice ?? int(0)).discountedPrice;
};

export const useRebirthSpentCoupons = (): eggint => {
    const { data: rebirthPrice } = useQuery(rebirthPriceQueryKey(), () => rebirthService.getRebirthPrice(), {
        staleTime: Infinity,
    });
    return useDiscountedPrice(rebirthPrice ?? int(0)).spentCoupons;
};

export default useRebirthPrice;
