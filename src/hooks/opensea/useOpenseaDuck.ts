import { useQuery, type UseQueryResult } from 'react-query';

import type { OpenseaNft } from '$shared/types';

import openseaService from '$/services/api/opensea';

const useOpenseaDuck = (assetId: duckId): UseQueryResult<OpenseaNft> =>
    useQuery(['opensea-ducks', assetId], () => openseaService.getNftByAssetId(assetId), { staleTime: Infinity });

export default useOpenseaDuck;
