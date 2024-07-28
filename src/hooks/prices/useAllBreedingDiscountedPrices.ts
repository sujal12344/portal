import useDiscountedPrice, { PriceDetails } from '../balances/useDiscountedPrice';
import useOracleStaticValue from '../oracle/useOracleStaticValue';
import useCanineIncubationPrice from './useCanineIncubationPrice';
import useFelineIncubationPrice from './useFelineIncubationPrice';
import useTurtleIncubationPrice from './useTurtleIncubationPrice';

type Props = {
    duck: Partial<PriceDetails>;
    turtle: Partial<PriceDetails>;
    canine: Partial<PriceDetails>;
    feline: Partial<PriceDetails>;
};

const useAllBreedingDiscountedPrices = (): Props => {
    const { data: ducklingPrice } = useOracleStaticValue('ducklingPrice');
    const turtleIncubationPrice = useTurtleIncubationPrice();
    const canineIncubationPrice = useCanineIncubationPrice();
    const felineIncubationPrice = useFelineIncubationPrice();
    const calculateHalf = true;

    return {
        duck: useDiscountedPrice(ducklingPrice),
        turtle: useDiscountedPrice(turtleIncubationPrice, calculateHalf),
        canine: useDiscountedPrice(canineIncubationPrice),
        feline: useDiscountedPrice(felineIncubationPrice),
    };
};

export default useAllBreedingDiscountedPrices;
