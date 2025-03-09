import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import type { IDuckType, IDuckWarsStats } from '$shared/types/games';

import gameService from '$/services/api/game';

export const useDuckAtWarsStats = (assetId: string): UseQueryResult<IDuckWarsStats> =>
    useQuery(['duck-wars-stats', assetId], async () => gameService.fetchDuckAtWarsStats(assetId), {
        staleTime: ONE_MINUTE,
    });

export const useDuckAtWarsDetails = (assetId: string): UseQueryResult<IDuckType | null> =>
    useQuery(['duck-wars-details', assetId], async () => gameService.fetchDuckAtWarsDetails(assetId), {
        staleTime: ONE_MINUTE,
    });
