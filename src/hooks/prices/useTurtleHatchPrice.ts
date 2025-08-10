import { useQuery } from '@tanstack/react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import turtlesIncubatorService from '$/services/api/turtles-incubator';

export const turtleHatchPriceQueryKey = (): string[] => ['last-turtle-hatch-price'];

const useTurtleHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastTurtleHatchPrice } = useQuery({
        queryKey: turtleHatchPriceQueryKey(),
        queryFn: async () => turtlesIncubatorService.fetchLastAnimalHatchPrice(),
        staleTime: Infinity,
    });

    if (!lastTurtleHatchPrice || !coupons) {
        return lastTurtleHatchPrice ?? int(0);
    }

    return pricesAndBalanceService.calculateTurtleHatchPrice(lastTurtleHatchPrice);
};

export default useTurtleHatchPrice;
