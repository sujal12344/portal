import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import turtlesService from '$/services/api/turtles';
import { isAssetId } from '$/utils/assets';

export const turtleDetailsQueryKey = (nftId: turtleId): string[] => ['turtle-details-v2', nftId];

const useTurtleDetailsV2 = (nftId: string) =>
    useQuery({
        queryKey: turtleDetailsQueryKey(nftId),
        queryFn: async () => turtlesService.fetchOneAnimalDetailsV2(nftId),
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useTurtleDetailsV2;
