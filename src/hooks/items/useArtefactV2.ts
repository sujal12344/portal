import { useQuery } from '@tanstack/react-query';

import artefactService from '$/services/api/artefact';

export const artefactQueryKey = (nftId: assetId): string[] => ['items', nftId];

const useArtefactV2 = (nftId: nftId) =>
    useQuery({
        queryKey: artefactQueryKey(nftId),
        queryFn: async () => artefactService.fetchOneArtefactDetails(nftId),
        staleTime: Infinity,
        enabled: !!nftId,
    });

export default useArtefactV2;
