import useDiscountedPrice from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';

const useBreedingPrice = (): integer | undefined => {
    const { data: ducklingPrice } = useOracleStaticValue('ducklingPrice');

    return useDiscountedPrice(ducklingPrice).discountedPrice;
};

export const useBreedingPriceSpentCoupons = (): integer | undefined => {
    const { data: ducklingPrice } = useOracleStaticValue('ducklingPrice');
    return useDiscountedPrice(ducklingPrice).spentCoupons;
};

export default useBreedingPrice;
