import { UseQueryResult, useQuery } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { Player } from '$shared/types/warsStats';

import gameStatsService from '$/services/api/game-stats';

export const duckWarsStatsPlayerDetailsKey = ['wars-stats-player-details-key'];

const usePlayersDetails = (lapId: string): UseQueryResult<Player[]> =>
    useQuery(duckWarsStatsPlayerDetailsKey, async () => gameStatsService.getPlayers(lapId), {
        staleTime: ONE_HOUR,
    });

export default usePlayersDetails;
