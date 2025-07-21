import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import ducksService from '$/services/api/ducks';

export const duckConnectionsQueryKey = (nftId: duckId): string[] => ['duck-connections', nftId];

const useDuckConnections = (nftId: duckId) =>
    useQuery({
        queryKey: duckConnectionsQueryKey(nftId),
        queryFn: async () => ducksService.fetchAnimalConnections(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useDuckConnections;
