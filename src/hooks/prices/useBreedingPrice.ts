import { int } from '$shared/utils';

import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useDiscountedPrice, { PriceDetails } from '../balances/useDiscountedPrice';

const useBreedingPrice = (): PriceDetails => {
    const { data: ducklingPrice } = useOracleStaticValue('ducklingPrice');

    return useDiscountedPrice(ducklingPrice ?? int(0));
};

export default useBreedingPrice;
