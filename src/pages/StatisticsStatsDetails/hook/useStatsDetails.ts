import { UseQueryResult, useQuery } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { Lap } from '$shared/types/warsStats';

import gameStatsService from '$/services/api/game-stats';

export const duckWarsStatsDetailsKey = ['wars-stats-details-key'];

const useStatsDetails = (lapId: string): UseQueryResult<Lap> =>
    useQuery(duckWarsStatsDetailsKey, () => gameStatsService.getLapsDetails(lapId), {
        staleTime: ONE_HOUR,
    });

export default useStatsDetails;
