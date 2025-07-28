import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { WithHuntParams } from '$shared/types';
import { IDuckDetailsV2 } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';

import ducksService from '$/services/api/ducks';
import { isAssetId } from '$/utils/assets';

export const duckDetailsQueryKey = (nftId: duckId): string[] => ['duck-details-without-extra', nftId];

const useDuckDetailsWithoutExtra = (
    nftId: string,
): UseQueryResult<IDuckDetailsV2 & WithHuntParams & WithRentalParams> =>
    useQuery(duckDetailsQueryKey(nftId), async () => ducksService.fetchOneDuckDetailsWithoutExtraV2(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useDuckDetailsWithoutExtra;
