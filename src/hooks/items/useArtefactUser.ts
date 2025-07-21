import { useQuery } from '@tanstack/react-query';

import artefactService from '$/services/api/artefact';

const artefactUserQueryKey = (): string => 'UserOwnedItems';

/** @deprecated */
const useArtefactUser = (userAddress: string) =>
    useQuery({
        queryKey: [artefactUserQueryKey()],
        queryFn: async () => artefactService.fetchArtefactDetailsForAddress(userAddress),
        staleTime: Infinity,
    });

export default useArtefactUser;
