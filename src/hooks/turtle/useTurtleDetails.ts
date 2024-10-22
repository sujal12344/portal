import { useQuery, UseQueryResult } from 'react-query';

import type { ITurtlesDetails } from '$shared/types';
import { ONE_SECOND } from '$shared/constants';

import turtlesService from '$/services/api/turtles';
import { isAssetId } from '$/utils/assets';

export const turtleDetailsQueryKey = (nftId: turtleId): string[] => ['turtle-details', nftId];

const useTurtleDetailsV2 = (nftId: string): UseQueryResult<ITurtlesDetails> =>
    useQuery(turtleDetailsQueryKey(nftId), () => turtlesService.fetchOneTurtleDetails(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useTurtleDetailsV2;
