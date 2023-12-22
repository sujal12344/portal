import { int } from '$shared/utils';

import couponsService from '$/services/api/coupons';
import useCoupons from '$/hooks/balances/useCoupons';

export interface PriceDetails {
    originalPrice: integer;
    discountedPrice: integer;
    spentCoupons: integer;
}

function useDiscountedPrice(price: integer): PriceDetails;
function useDiscountedPrice(price: integer | undefined | null): Partial<PriceDetails>;
function useDiscountedPrice(price: integer | undefined | null): Partial<PriceDetails> {
    const { data: coupons } = useCoupons();

    if (price == null) {
        return {};
    }

    if (!coupons) {
        return { discountedPrice: price, spentCoupons: int(0) };
    }

    return {
        discountedPrice: couponsService.calculateDiscountedPrice(price, coupons).discountedPrice,
        spentCoupons: couponsService.calculateSpentCoupons(price, coupons),
    };
}

export default useDiscountedPrice;
