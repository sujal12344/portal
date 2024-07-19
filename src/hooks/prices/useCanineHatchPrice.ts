import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import caninesIncubatorService from '$/services/api/canines-incubator';

export const canineHatchPriceQueryKey = (): string[] => ['last-canine-hatch-price'];

const useCanineHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastCanineHatchPrice } = useQuery(
        canineHatchPriceQueryKey(),
        () => caninesIncubatorService.fetchLastAnimalHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastCanineHatchPrice || !coupons) {
        return lastCanineHatchPrice ?? int(1);
    }

    return pricesAndBalanceService.calculateAnimalHatchPrice(lastCanineHatchPrice);
};

export const useCanineHatchSpentCoupons = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastCanineHatchPrice } = useQuery(
        canineHatchPriceQueryKey(),
        () => caninesIncubatorService.fetchLastAnimalHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastCanineHatchPrice || !coupons) {
        return lastCanineHatchPrice || int(1);
    }

    return pricesAndBalanceService.calculatedCanineHatchSpentCoupons(lastCanineHatchPrice, coupons);
};
export default useCanineHatchPrice;
