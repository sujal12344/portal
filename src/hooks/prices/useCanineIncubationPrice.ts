import useDiscountedPrice from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useCanineIncubationPrice = (): integer | undefined => {
    const { data: canineIncubationFee } = useOracleStaticValue('canineIncubationFee');

    return canineIncubationFee;
};
export const useCanineIncubationDiscount = (): integer | undefined => {
    const { data: canineIncubationFee } = useOracleStaticValue('canineIncubationFee');
    return useDiscountedPrice(canineIncubationFee).discountedPrice;
};

export const useCanineIncubationSpentCoupons = (): integer | undefined => {
    const { data: canineIncubationFee } = useOracleStaticValue('canineIncubationFee');
    return useDiscountedPrice(canineIncubationFee).spentCoupons;
};

export default useCanineIncubationPrice;
