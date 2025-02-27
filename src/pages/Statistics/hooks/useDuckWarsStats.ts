import { UseQueryResult, useQuery } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { Lap } from '$shared/types/warsStats';

import gameStatsService from '$/services/api/game-stats';

const duckWarsStatsKey = ['duck-wars-stats'];

const useDuckWarsStats = (): UseQueryResult<Lap[]> =>
    useQuery(duckWarsStatsKey, async () => gameStatsService.getLaps(), {
        staleTime: ONE_HOUR,
    });

export default useDuckWarsStats;
