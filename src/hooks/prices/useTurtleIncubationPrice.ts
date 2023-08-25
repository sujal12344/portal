import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useDiscountedPrice from '../balances/useDiscountedPrice';

const useTurtleIncubationPrice = (): integer | undefined => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');

    return useDiscountedPrice(turtleIncubationFee).discountedPrice;
};

export default useTurtleIncubationPrice;
