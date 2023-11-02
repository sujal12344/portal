import { useQuery, type UseQueryResult } from 'react-query';

import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';

export const artefactUserQueryKey = (): string => 'UserOwnedItems';

const useArtefactUser = (userAddress: string): UseQueryResult<IArtefact[]> =>
    useQuery(artefactUserQueryKey(), () => artefactService.fetchAllArtefactsForUser(userAddress), {
        staleTime: Infinity,
    });

export default useArtefactUser;
