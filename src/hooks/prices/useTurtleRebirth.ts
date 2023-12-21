import { int } from '$shared/utils';

import useDiscountedPrice, { PriceDetails } from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

const useTurtleRebirthPrice = (): PriceDetails => {
    const { data: eggPrice } = useOracleStaticValue('turtleEggRebirthPrice');
    const { originalPrice, discountedPrice, spentCoupons } = useDiscountedPrice(eggPrice ?? int(0));

    return { originalPrice, discountedPrice, spentCoupons };
};

export default useTurtleRebirthPrice;
