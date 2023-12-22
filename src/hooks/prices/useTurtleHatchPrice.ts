import { useQuery } from 'react-query';

import { int } from '$shared/utils';
import { DiscountedPrice } from '$shared/services/coupons/CommonCouponsService';

import useCoupons from '$/hooks/balances/useCoupons';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

export const turtleHatchPriceQueryKey = (): string[] => ['last-turtle-hatch-price'];

const useTurtleHatchPrice = (): DiscountedPrice => {
    const { data: coupons } = useCoupons();
    const { data: lastTurtleHatchPrice } = useQuery(
        turtleHatchPriceQueryKey(),
        () => turtlesIncubatorService.fetchLastTurtleHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastTurtleHatchPrice || !coupons) {
        const discountedPrice = int(0);
        const spentCoupons = int(0);
        return { discountedPrice, spentCoupons };
    }

    return pricesAndBalanceService.calculateTurtleHatchPrice(lastTurtleHatchPrice, coupons);
};

export default useTurtleHatchPrice;
