import { useQuery } from '@tanstack/react-query';

import { Assets, ONE_MINUTE } from '$shared/constants';

import { type PricesContextType } from '$/contexts/PricesContext';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const usePrice = (pair: keyof PricesContextType): { price: number; error: string | null } => {
    let price = 0;
    let error: string | null = null;
    const [assetA, assetB] = pair.split('/') as Array<keyof Assets>;

    const { data } = useQuery({
        queryKey: [pair],
        queryFn: async () => pricesAndBalanceService.getAssetPrice(assetA, assetB),
        staleTime: ONE_MINUTE,
    });

    if (data) {
        price = data.price / data.decimals;
        error = data.error;
    }

    return { price, error };
};

export default usePrice;
