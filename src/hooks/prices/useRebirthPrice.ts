import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import rebirthService from '$/services/api/rebirth';

const rebirthPriceQueryKey = (): string[] => ['rebirth-price'];

const useRebirthPrice = (): eggint => {
    const { data: rebirthPrice } = useQuery(rebirthPriceQueryKey(), async () => rebirthService.getRebirthPrice(), {
        staleTime: Infinity,
    });

    return useDiscountedPrice(rebirthPrice ?? int(0)).discountedPrice;
};

export const useRebirthSpentCoupons = (): eggint => {
    const { data: rebirthPrice } = useQuery(rebirthPriceQueryKey(), async () => rebirthService.getRebirthPrice(), {
        staleTime: Infinity,
    });
    return useDiscountedPrice(rebirthPrice ?? int(0)).spentCoupons;
};

export default useRebirthPrice;
