import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import rebirthTurtleService from '$/services/api/rebirth-turtle';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

export const turtleRebirthPriceQueryKey = (): string[] => ['turtleEggRebirthPrice'];

const useTurtleRebirthPrice = (): eggint => {
    const { data: rebirthPrice } = useQuery(
        turtleRebirthPriceQueryKey(),
        () => rebirthTurtleService.getRebirthTurtlePrice(),
        {
            staleTime: Infinity,
        },
    );

    return useDiscountedPrice(rebirthPrice ?? int(0)).discountedPrice;
};

export default useTurtleRebirthPrice;
