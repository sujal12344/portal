import { useQuery, type UseQueryResult } from 'react-query';

import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';

const artefactUserQueryKey = (): string => 'UserOwnedItems';

/** @deprecated */
const useArtefactUser = (userAddress: string): UseQueryResult<IArtefact[]> =>
    useQuery(artefactUserQueryKey(), async () => artefactService.fetchArtefactDetailsForAddress(userAddress), {
        staleTime: Infinity,
    });

export default useArtefactUser;
