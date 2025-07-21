import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

const duckHuntDetailsQueryKey = (nftId: duckId, refetchQuery?: string): string[] => [
    'duck-hunt-details-v2',
    nftId,
    refetchQuery || '',
];

const useDuckHuntDetailsV2 = (nftId: string, refetchQuery?: string | number) =>
    useQuery({
        queryKey: duckHuntDetailsQueryKey(nftId, String(refetchQuery)),
        queryFn: async () => ducksService.fetchOneDuckHuntDetailsV2(nftId),
        enabled: isAssetId(nftId),
        staleTime: 2 * ONE_SECOND,
    });

export default useDuckHuntDetailsV2;
