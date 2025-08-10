import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

const duckHuntDetailsQueryKey = (nftId: duckId): string[] => ['duck-hunt-details', nftId];

/** @deprecated */
const useDuckHuntDetails = (nftId: string) =>
    useQuery({
        queryKey: duckHuntDetailsQueryKey(nftId),
        queryFn: async () => ducksService.fetchOneDuckHuntDetails(nftId),
        enabled: isAssetId(nftId),
        staleTime: 2 * ONE_SECOND,
    });

export default useDuckHuntDetails;
