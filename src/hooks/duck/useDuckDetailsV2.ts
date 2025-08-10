import { useQuery, keepPreviousData } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

export const duckDetailsQueryKey = (nftId: duckId, refetchQuery?: string): string[] => [
    'duck-details-v2',
    nftId,
    refetchQuery || '',
];

const useDuckDetails = (nftId: string, refetchQuery?: string | number) =>
    useQuery({
        queryKey: duckDetailsQueryKey(nftId, String(refetchQuery)),
        queryFn: async () => ducksService.fetchOneDuckDetailsV2(nftId),
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_MINUTE,
        placeholderData: keepPreviousData,
    });

export default useDuckDetails;
