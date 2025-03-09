import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { AnimalConnection } from '$shared/types/animals';

import ducksService from '$/services/api/ducks';

export const duckConnectionsQueryKey = (nftId: duckId): string[] => ['duck-connections', nftId];

const useDuckConnections = (nftId: duckId): UseQueryResult<AnimalConnection[]> =>
    useQuery(duckConnectionsQueryKey(nftId), async () => ducksService.fetchAnimalConnections(nftId), {
        staleTime: 20 * ONE_SECOND,
    });

export default useDuckConnections;
