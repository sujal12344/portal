import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

export const turtleHatchPriceQueryKey = (): string[] => ['last-turtle-hatch-price'];

const useTurtleHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastTurtleHatchPrice } = useQuery(
        turtleHatchPriceQueryKey(),
        () => turtlesIncubatorService.fetchLastTurtleHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastTurtleHatchPrice || !coupons) {
        return lastTurtleHatchPrice ?? int(0);
    }

    return pricesAndBalanceService.calculateTurtleHatchPrice(lastTurtleHatchPrice, coupons);
};

export const useTurtleHatchSpentCoupons = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastTurtleHatchPrice } = useQuery(
        turtleHatchPriceQueryKey(),
        () => turtlesIncubatorService.fetchLastTurtleHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastTurtleHatchPrice || !coupons) {
        return lastTurtleHatchPrice ?? int(0);
    }

    return pricesAndBalanceService.calculatedTurtleHatchSpentCoupons(lastTurtleHatchPrice, coupons);
};
export default useTurtleHatchPrice;
