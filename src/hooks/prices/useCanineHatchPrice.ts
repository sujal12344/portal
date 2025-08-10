import { useQuery } from '@tanstack/react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import caninesIncubatorService from '$/services/api/canines-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const canineHatchPriceQueryKey = (): string[] => ['last-canine-hatch-price'];

const useCanineHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: lastCanineHatchPrice } = useQuery({
        queryKey: canineHatchPriceQueryKey(),
        queryFn: async () => caninesIncubatorService.fetchLastAnimalHatchPrice(),
        staleTime: Infinity,
    });

    if (!lastCanineHatchPrice || !coupons) {
        return lastCanineHatchPrice ?? int(1);
    }

    return pricesAndBalanceService.calculateAnimalHatchPrice(lastCanineHatchPrice);
};

export default useCanineHatchPrice;
