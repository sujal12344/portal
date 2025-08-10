import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import accountBoosterService from '$/services/api/account-boosters';
import { ArtefactCooldown, ArtefactType } from '$shared/types';

export const artefactQueryKey = (nftId: assetId, name: ArtefactType): string[] => ['items-stake-cooldown', nftId, name];

const useArtefactCooldown = (nftId: assetId, name: ArtefactType): UseQueryResult<ArtefactCooldown> =>
    useQuery({
        queryKey: artefactQueryKey(nftId, name),
        queryFn: async () => accountBoosterService.getCooldown(nftId, name),
        staleTime: Infinity,
    });

export default useArtefactCooldown;
