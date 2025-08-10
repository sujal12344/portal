import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';

export const artefactQueryKey = (nftId: assetId): string[] => ['items', nftId];

const useArtefact = (nftId: nftId): UseQueryResult<IArtefact> =>
    useQuery({
        queryKey: artefactQueryKey(nftId),
        queryFn: async () => artefactService.getArtefactDetails(nftId),
        staleTime: Infinity,
    });

export default useArtefact;
