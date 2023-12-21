import { useQuery } from 'react-query';

import { int } from '$shared/utils';

import rebirthService from '$/services/api/rebirth';
import useDiscountedPrice, { PriceDetails } from '$/hooks/balances/useDiscountedPrice';

export const rebirthPriceQueryKey = (): string[] => ['rebirth-price'];

const useRebirthPrice = (): PriceDetails => {
    const { data: rebirthPrice } = useQuery(rebirthPriceQueryKey(), () => rebirthService.getRebirthPrice(), {
        staleTime: Infinity,
    });
    return useDiscountedPrice(rebirthPrice ?? int(0));
};

export default useRebirthPrice;
