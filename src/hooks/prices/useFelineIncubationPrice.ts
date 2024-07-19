import useDiscountedPrice from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useFelineIncubationPrice = (): integer | undefined => {
    const { data: felineIncubationFee } = useOracleStaticValue('felineIncubationFee');

    return felineIncubationFee;
};

export const useFelineIncubationDiscount = (): integer | undefined => {
    const { data: felineIncubationFee } = useOracleStaticValue('felineIncubationFee');
    return useDiscountedPrice(felineIncubationFee).discountedPrice;
};

export const useFelineIncubationSpentCoupons = (): integer | undefined => {
    const { data: felineIncubationFee } = useOracleStaticValue('felineIncubationFee');
    return useDiscountedPrice(felineIncubationFee).spentCoupons;
};

export default useFelineIncubationPrice;
