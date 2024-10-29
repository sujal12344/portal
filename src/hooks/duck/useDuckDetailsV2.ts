import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { WithHuntParams } from '$shared/types';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

export const duckDetailsQueryKey = (nftId: duckId): string[] => ['duck-details-v2', nftId];

const useDuckDetails = (nftId: string): UseQueryResult<IDuckDetailsLocked & WithHuntParams & WithRentalParams> =>
    useQuery(duckDetailsQueryKey(nftId), () => ducksService.fetchOneDuckDetailsV2(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useDuckDetails;
