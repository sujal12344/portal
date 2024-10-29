import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { DuckConnection } from '$shared/types';

import ducksService from '$/services/api/ducks';

export const duckConnectionsQueryKey = (nftId: duckId): string[] => ['duck-connections', nftId];

const useDuckConnections = (nftId: duckId): UseQueryResult<DuckConnection[]> =>
    useQuery(duckConnectionsQueryKey(nftId), () => ducksService.fetchDuckConnections(nftId), {
        staleTime: 20 * ONE_SECOND,
    });

export default useDuckConnections;
