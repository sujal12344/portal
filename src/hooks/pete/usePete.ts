import { useQuery, type UseQueryResult } from 'react-query';

import { IPete } from '$shared/types/cache-api/pete';

import peteService from '$/services/api/pete';

export const peteQueryKey = (nftId: assetId): string[] => ['petes', nftId];

const usePete = (nftId: nftId): UseQueryResult<IPete> =>
    useQuery(peteQueryKey(nftId), () => peteService.getPeteDetails(nftId), { staleTime: Infinity });

export default usePete;
