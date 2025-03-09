import { useQuery, type UseQueryResult } from 'react-query';

import { IArtefactV2 } from '$shared/types/items';

import artefactService from '$/services/api/artefact';

const artefactUserQueryKey = (): string => 'UserOwnedItemsV2';

const useArtefactUser = (userAddress: string, onlyAvailable = false): UseQueryResult<IArtefactV2[]> =>
    useQuery(artefactUserQueryKey(), async () => artefactService.fetchUserArtefacts(userAddress, onlyAvailable), {
        staleTime: Infinity,
    });

export default useArtefactUser;
