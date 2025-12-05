import { useQuery } from '@tanstack/react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import bullsIncubatorService from '$/services/api/bulls-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const bullHatchPriceQueryKey = (): string[] => ['last-bull-hatch-price'];

const useBullHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastBullHatchPrice } = useQuery({
        queryKey: bullHatchPriceQueryKey(),
        queryFn: async () => bullsIncubatorService.fetchLastAnimalHatchPrice(),
        staleTime: Infinity,
    });

    if (!lastBullHatchPrice || !coupons) {
        return lastBullHatchPrice || int(0);
    }

    return pricesAndBalanceService.calculateAnimalHatchPrice(lastBullHatchPrice);
};

export default useBullHatchPrice;
