import { useQuery } from 'react-query';

import { int } from '$shared/utils';
import { DiscountedPrice } from '$shared/services/coupons/CommonCouponsService';

import useCoupons from '$/hooks/balances/useCoupons';
import incubatorService from '$/services/api/incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

export const duckHatchPriceQueryKey = (): string[] => ['last-duck-hatch-price'];

const useDuckHatchPrice = (): DiscountedPrice => {
    const { data: coupons } = useCoupons();
    const { data: lastDuckHatchPrice } = useQuery(
        duckHatchPriceQueryKey(),
        () => incubatorService.fetchLastDuckHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastDuckHatchPrice || !coupons) {
        const discountedPrice = int(0);
        const spentCoupons = int(0);
        return { discountedPrice, spentCoupons };
    }

    return pricesAndBalanceService.calculateDuckHatchPrice(lastDuckHatchPrice, coupons);
};

export default useDuckHatchPrice;
