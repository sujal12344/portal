import { useQuery, type UseQueryResult } from 'react-query';

import artefactService from '$/services/api/artefact';
import { IArtefactV2 } from '$shared/types/items';

export const artefactQueryKey = (nftId: assetId): string[] => ['items', nftId];

const useArtefactV2 = (nftId: nftId): UseQueryResult<IArtefactV2> =>
    useQuery(artefactQueryKey(nftId), async () => artefactService.fetchOneArtefactDetails(nftId), {
        staleTime: Infinity,
        enabled: !!nftId,
    });

export default useArtefactV2;
