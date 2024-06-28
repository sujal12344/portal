import { UseQueryResult, useQuery } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { Lap } from '$shared/types/warsStats';

import gameStatsService from '$/services/api/game-stats';

export const duckWarsStatsKey = ['duck-wars-stats'];

const useDuckWarsStats = (): UseQueryResult<Lap[]> =>
    useQuery(duckWarsStatsKey, () => gameStatsService.getLaps(), {
        staleTime: ONE_HOUR,
    });

export default useDuckWarsStats;
