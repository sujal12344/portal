import { int } from '$shared/utils';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

const useTurtleRebirthPrice = (): eggint => {
    const { data: eggPrice } = useOracleStaticValue('turtleEggRebirthPrice');
    const rebirthWithDiscounted = useDiscountedPrice(eggPrice ?? int(0)).discountedPrice;
    return rebirthWithDiscounted;
};

export default useTurtleRebirthPrice;
