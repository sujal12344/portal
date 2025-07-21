import { useQuery } from '@tanstack/react-query';

import artefactService from '$/services/api/artefact';

export const artefactQueryKey = (nftId: assetId): string[] => ['items', nftId];

const useArtefact = (nftId: nftId) =>
    useQuery({
        queryKey: artefactQueryKey(nftId),
        queryFn: async () => artefactService.getArtefactDetails(nftId),
        staleTime: Infinity,
    });

export default useArtefact;
