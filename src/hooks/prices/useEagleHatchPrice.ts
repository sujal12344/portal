import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { ONE_SECOND } from '$shared/constants';

const eagleHatchPriceQueryKey = (): string[] => ['last-eagle-hatch-price'];
const calculateFinalPrice = (hatchPrice: eggint): eggint => (hatchPrice * 1500000 + 1500000) as integer;

const useEagleHatchPrice = (): eggint => {
    const { data: coupons } = useCoupons();
    const { data: eagleData } = useQuery(
        eagleHatchPriceQueryKey(),
        async () => {
            const [lastEagleHatchPrice, eagleAmount] = await Promise.all([
                eaglesIncubatorService.fetchLastAnimalHatchPrice(),
                eaglesIncubatorService.fetchAnimalAmount(),
            ]);
            return { lastEagleHatchPrice, eagleAmount };
        },
        { staleTime: ONE_SECOND },
    );

    const { lastEagleHatchPrice, eagleAmount } = eagleData || {};
    console.log('lastEagleHatchPrice', lastEagleHatchPrice, eagleAmount);
    if (eagleAmount === 0) {
        return 1.05e9 as integer; // first eagle price
    }

    if (lastEagleHatchPrice && !coupons) {
        return calculateFinalPrice(lastEagleHatchPrice);
    } else if ((!lastEagleHatchPrice && coupons) || (!lastEagleHatchPrice && !coupons)) {
        return int(1);
    } else {
        const hatchPrice = pricesAndBalanceService.calculateAnimalHatchPrice(lastEagleHatchPrice as integer);
        return calculateFinalPrice(hatchPrice);
    }
};

export default useEagleHatchPrice;
