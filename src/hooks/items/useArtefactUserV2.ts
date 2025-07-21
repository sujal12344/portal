import { useQuery } from '@tanstack/react-query';

import artefactService from '$/services/api/artefact';

const artefactUserQueryKey = (): string => 'UserOwnedItemsV2';

const useArtefactUser = (userAddress: string, onlyAvailable = false) =>
    useQuery({
        queryKey: [artefactUserQueryKey()],
        queryFn: async () => artefactService.fetchUserArtefacts(userAddress, onlyAvailable),
        staleTime: Infinity,
    });

export default useArtefactUser;
