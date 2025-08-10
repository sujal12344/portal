import { useQuery } from '@tanstack/react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import incubatorService from '$/services/api/incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

export const duckHatchPriceQueryKey = (): string[] => ['last-duck-hatch-price'];

const useDuckHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastDuckHatchPrice } = useQuery({
        queryKey: duckHatchPriceQueryKey(),
        queryFn: async () => incubatorService.fetchLastAnimalHatchPrice(),
        staleTime: Infinity,
    });

    if (!lastDuckHatchPrice || !coupons) {
        return lastDuckHatchPrice ?? int(0);
    }

    return pricesAndBalanceService.calculateDuckHatchPrice(lastDuckHatchPrice, coupons);
};

export const useDuckHatchSpentCoupons = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastDuckHatchPrice } = useQuery({
        queryKey: duckHatchPriceQueryKey(),
        queryFn: async () => incubatorService.fetchLastAnimalHatchPrice(),
        staleTime: Infinity,
    });

    if (!lastDuckHatchPrice || !coupons) {
        return lastDuckHatchPrice ?? int(0);
    }
    return pricesAndBalanceService.calculatedDuckHatchSpentCoupons(lastDuckHatchPrice, coupons);
};

export default useDuckHatchPrice;
