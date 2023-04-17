import { useQuery, UseQueryResult } from 'react-query';

import type { AssetDetails, ArtefactType } from '$shared/types';

import artefactService from '$/services/api/artefact';
import { duckHouseService, megaDuckHouseService } from '$/services/api/duck-houses';

export const duckHouseQueryCacheKey = (duckHouseId: assetId): string[] => ['duck-house-ducks', duckHouseId];

const useDuckHouseDucks = (duckHouseId: assetId, type: ArtefactType): UseQueryResult<AssetDetails[]> =>
    useQuery(
        duckHouseQueryCacheKey(duckHouseId),
        () =>
            artefactService.isMegaDuckHouse(type)
                ? megaDuckHouseService.fetchStakedDucks(duckHouseId)
                : duckHouseService.fetchStakedDucks(duckHouseId),
        { staleTime: Infinity },
    );

export default useDuckHouseDucks;
