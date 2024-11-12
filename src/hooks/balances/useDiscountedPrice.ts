import { int } from '$shared/utils';

import useCoupons from '$/hooks/balances/useCoupons';
import couponsService from '$/services/api/coupons';

export interface PriceDetails {
    originalPrice: integer;
    discountedPrice: integer;
    spentCoupons: integer;
}

function useDiscountedPrice(price: integer, calculateHalf?: boolean): PriceDetails;
function useDiscountedPrice(price: integer | undefined | null, calculateHalf?: boolean): Partial<PriceDetails>;
function useDiscountedPrice(price: integer | undefined | null, calculateHalf?: boolean): Partial<PriceDetails> {
    const { data: coupons } = useCoupons();

    if (price == null) {
        return {};
    }

    if (!coupons) {
        return { discountedPrice: price, spentCoupons: int(0), originalPrice: price };
    }

    if (calculateHalf) {
        return {
            discountedPrice: couponsService.calculateDiscountedPriceTurtles(price, coupons),
            spentCoupons: couponsService.calculateSpentCouponsTurtles(price, coupons) as integer,
            originalPrice: price,
        };
    }
    return {
        discountedPrice: couponsService.calculateDiscountedPrice(price, coupons),
        spentCoupons: couponsService.calculateSpentCoupons(price, coupons),
        originalPrice: price,
    };
}

export default useDiscountedPrice;
