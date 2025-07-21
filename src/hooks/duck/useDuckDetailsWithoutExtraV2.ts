import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

export const duckDetailsQueryKey = (nftId: duckId): string[] => ['duck-details-without-extra', nftId];

const useDuckDetailsWithoutExtra = (nftId: string) =>
    useQuery({
        queryKey: duckDetailsQueryKey(nftId),
        queryFn: async () => ducksService.fetchOneDuckDetailsWithoutExtraV2(nftId),
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useDuckDetailsWithoutExtra;
