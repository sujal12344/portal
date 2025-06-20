import { useQuery, UseQueryResult } from 'react-query';

import type { ArtefactType } from '$shared/types';

import artefactService from '$/services/api/artefact';
import { duckHouseService, megaDuckHouseService, xmasStbleService } from '$/services/api/duck-houses';
import ducksService from '$/services/api/ducks';
import { IDuckDetailsLocked } from '$shared/types/ducks';

export const duckHouseQueryCacheKey = (duckHouseId: assetId): string[] => ['duck-house-ducks', duckHouseId];

const useDuckHouseDucks = (
    duckHouseId: assetId,
    type: ArtefactType,
    userAddress: addressId,
): UseQueryResult<IDuckDetailsLocked[]> =>
    useQuery(
        duckHouseQueryCacheKey(duckHouseId),
        async () => {
            const isXstble = artefactService.isXmasStble(type);
            const ducks = await ducksService.fetchUserPageDucksV2(userAddress, { huntDetails: isXstble });

            const results = await Promise.all([
                isXstble ? xmasStbleService.fetchStakedDucksData(duckHouseId) : Promise.resolve([]),
                artefactService.isMegaDuckHouse(type)
                    ? megaDuckHouseService.fetchStakedDucksData(duckHouseId)
                    : Promise.resolve([]),
                duckHouseService.fetchStakedDucksData(duckHouseId),
            ]);
            const allKeys = results.flat().map((item) => item.key);

            const assetIds = new Set(allKeys.map((key) => key.split('_')[0]));

            const filteredDucks = ducks.filter((duck) => assetIds.has(duck.assetId));

            return filteredDucks;
        },
        { staleTime: Infinity },
    );

export default useDuckHouseDucks;
