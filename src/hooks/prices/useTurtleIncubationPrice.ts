import useDiscountedPrice from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useTurtleIncubationPrice = (): integer | undefined => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');

    return turtleIncubationFee;
};
export const useTurtleIncubationDiscount = (): integer | undefined => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');
    return useDiscountedPrice(turtleIncubationFee).discountedPrice;
};

export const useTurtleIncubationSpentCoupons = (): integer | undefined => {
    const { data: turtleIncubationFee } = useOracleStaticValue('turtleIncubationFee');
    return useDiscountedPrice(turtleIncubationFee).spentCoupons;
};

export default useTurtleIncubationPrice;
