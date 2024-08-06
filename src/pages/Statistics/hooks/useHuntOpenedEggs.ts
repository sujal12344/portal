import { UseQueryResult, useQuery } from 'react-query';
import dayjs from 'dayjs';

import { ONE_HOUR } from '$shared/constants';

import duckHuntService from '$/services/api/duck-hunt';
import { AdminHuntCaughtEggsStatsForCalendar } from '$/types/duck';
import { DATE } from '$/constants';

export const huntOpenedEggsKey = ['hunt-opened-eggs'];

const useHuntOpenedEggs = (): UseQueryResult<AdminHuntCaughtEggsStatsForCalendar[]> => {
    const currentTo = new Date();
    const currentFrom = new Date();
    currentFrom.setFullYear(currentTo.getFullYear() - 1);

    const from = dayjs(currentFrom.getTime()).format(DATE);
    const to = dayjs(currentTo.getTime()).format(DATE);

    return useQuery(huntOpenedEggsKey, () => duckHuntService.fetchOpenedEggsCalendar({ from, to }), {
        staleTime: ONE_HOUR,
        refetchOnMount: false,
    });
};
export default useHuntOpenedEggs;
