import { int } from '$shared/utils';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

const useTurtleRebirthPrice = (): eggint => {
    const { data: eggPrice } = useOracleStaticValue('turtleEggRebirthPrice');
    const rebirthWithDiscounted = useDiscountedPrice(eggPrice ?? int(0)).discountedPrice;
    return rebirthWithDiscounted;
};

export const useTurtleRebirthSpentCoupons = (): eggint => {
    const { data: eggPrice } = useOracleStaticValue('turtleEggRebirthPrice');
    const spentCoupons = useDiscountedPrice(eggPrice ?? int(0)).spentCoupons;
    return spentCoupons;
};

export default useTurtleRebirthPrice;
