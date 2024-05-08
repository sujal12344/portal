import { UseQueryResult, useQuery } from 'react-query';
import dayjs from 'dayjs';

import { ONE_HOUR } from '$shared/constants';

import duckHuntService from '$/services/api/duck-hunt';
import { AdminHuntCaughtEggsStatsForCalendar } from '$/types/duck';
import { DATE } from '$/constants';

export const huntOpenedEggsKey = ['hunt-opened-eggs'];

const useHuntOpenedEggs = (): UseQueryResult<AdminHuntCaughtEggsStatsForCalendar[]> => {
    const from = dayjs(Date.now()).subtract(1, 'year').startOf('year').format(DATE);
    const to = dayjs(Date.now()).format(DATE);

    return useQuery(huntOpenedEggsKey, () => duckHuntService.fetchOpenedEggsCalendar({ from, to }), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });
};
export default useHuntOpenedEggs;
