import { useQuery, UseQueryResult } from 'react-query';

import shakeItService from '$/services/api/shakeIt';

const TEN_MINUTES = 10 * 60 * 1000;

const shakeItByAssetQueryKey = (assetId: string, txId: txId): string[] => ['assetId', assetId, 'txId-shakeIt', txId];

const useShakeItByAsset = (assetId: string, txId: txId): UseQueryResult<any> =>
    useQuery(shakeItByAssetQueryKey(assetId, txId), () => shakeItService.getShakeItByAssetOnAddress(assetId, txId), {
        staleTime: TEN_MINUTES,
    });

export default useShakeItByAsset;
