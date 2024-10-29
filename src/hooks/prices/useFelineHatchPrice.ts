import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import felinesIncubatorService from '$/services/api/felines-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const felineHatchPriceQueryKey = (): string[] => ['last-feline-hatch-price'];

const useFelineHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastFelineHatchPrice } = useQuery(
        felineHatchPriceQueryKey(),
        () => felinesIncubatorService.fetchLastAnimalHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastFelineHatchPrice || !coupons) {
        return lastFelineHatchPrice || int(1);
    }

    return pricesAndBalanceService.calculateAnimalHatchPrice(lastFelineHatchPrice);
};

export const useFelineHatchSpentCoupons = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastFelineHatchPrice } = useQuery(
        felineHatchPriceQueryKey(),
        () => felinesIncubatorService.fetchLastAnimalHatchPrice(),
        { staleTime: Infinity },
    );

    if (!lastFelineHatchPrice || !coupons) {
        return lastFelineHatchPrice ?? int(0);
    }

    return pricesAndBalanceService.calculatedFelineHatchSpentCoupons(lastFelineHatchPrice, coupons);
};
export default useFelineHatchPrice;
