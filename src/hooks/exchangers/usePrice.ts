import { useQuery } from 'react-query';

import { Assets, ONE_MINUTE } from '$shared/constants';

import { type PricesContextType } from '$/contexts/PricesContext';
import pricesAndBalanceService from '$/services/api/prices-and-balance';

const usePrice = (pair: keyof PricesContextType): number => {
    let price = 0;
    const [assetA, assetB] = pair.split('/') as Array<keyof Assets>;
    const { data } = useQuery(pair, () => pricesAndBalanceService.getAssetPrice(assetA, assetB), {
        staleTime: ONE_MINUTE,
    });

    if (data) {
        price = data.price / data.decimals;
    }

    return price;
};

export default usePrice;
