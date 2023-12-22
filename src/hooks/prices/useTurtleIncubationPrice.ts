import { int } from '$shared/utils';

import useDiscountedPrice, { PriceDetails } from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useTurtleIncubationPrice = (): PriceDetails => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');

    return useDiscountedPrice(turtleIncubationFee ?? int(0));
};

export default useTurtleIncubationPrice;
