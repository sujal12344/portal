import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { IArtefactV2 } from '$shared/types/items';

import artefactService from '$/services/api/artefact';

const artefactUserQueryKey = (userAddress: string, onlyAvailable: boolean): (string | boolean)[] => [
    'UserOwnedItemsV2',
    userAddress,
    onlyAvailable,
];

const useArtefactUser = (userAddress: string, onlyAvailable = false): UseQueryResult<IArtefactV2[]> =>
    useQuery({
        queryKey: artefactUserQueryKey(userAddress, onlyAvailable),
        queryFn: async () => artefactService.fetchUserArtefacts(userAddress, onlyAvailable),
        staleTime: Infinity,
    });

export default useArtefactUser;
