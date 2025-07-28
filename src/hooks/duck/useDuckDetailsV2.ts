import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import type { WithHuntParams } from '$shared/types';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

export const duckDetailsQueryKey = (nftId: duckId, refetchQuery?: string): string[] => [
    'duck-details-v2',
    nftId,
    refetchQuery || '',
];

const useDuckDetails = (
    nftId: string,
    refetchQuery?: string | number,
): UseQueryResult<IDuckDetailsLocked & WithHuntParams & WithRentalParams> =>
    useQuery(duckDetailsQueryKey(nftId, String(refetchQuery)), async () => ducksService.fetchOneDuckDetailsV2(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_MINUTE,
        keepPreviousData: !!refetchQuery,
    });

export default useDuckDetails;
