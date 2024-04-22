import { useQuery, UseQueryResult } from 'react-query';

import type { ArtefactType, AssetDetails } from '$shared/types';

import artefactService from '$/services/api/artefact';
import {
    duckHouseService,
    legacyDuckHouseService,
    legacyMegaDuckHouseService,
    megaDuckHouseService,
    xmasStbleService,
} from '$/services/api/duck-houses';

export const duckHouseQueryCacheKey = (duckHouseId: assetId): string[] => ['duck-house-ducks', duckHouseId];

const useDuckHouseDucks = (
    duckHouseId: assetId,
    type: ArtefactType,
    isLegacy: boolean,
): UseQueryResult<AssetDetails[]> =>
    useQuery(
        duckHouseQueryCacheKey(duckHouseId),
        () => {
            if (isLegacy) {
                if (artefactService.isMegaDuckHouse(type)) {
                    return legacyMegaDuckHouseService.fetchStakedDucks(duckHouseId);
                }
                return legacyDuckHouseService.fetchStakedDucks(duckHouseId);
            }
            if (artefactService.isXmasStble(type)) {
                return xmasStbleService.fetchStakedDucks(duckHouseId);
            }
            if (artefactService.isMegaDuckHouse(type)) {
                return megaDuckHouseService.fetchStakedDucks(duckHouseId);
            }
            return duckHouseService.fetchStakedDucks(duckHouseId);
        },
        { staleTime: Infinity },
    );

export default useDuckHouseDucks;
