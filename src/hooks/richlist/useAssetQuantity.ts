import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';

import richlistService from '$/services/api/richlist';

const assetQuantityKey = ['asset-quantity-key'];

const useAssetsRichlist = (): UseQueryResult<number> =>
    useQuery(assetQuantityKey, () => richlistService.fetchTotalCirculatingEggs(), {
        staleTime: ONE_HOUR,
    });

export default useAssetsRichlist;
