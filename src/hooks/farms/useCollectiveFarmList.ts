import { useQuery, UseQueryResult } from 'react-query';

import type { ICollectiveFarms } from '$shared/types';

import collectiveFarmsService from '$/services/api/collective-farm';

export const collectiveFarmListQueryKey = (): string[] => ['collective-farms'];

const useCollectiveFarmList = (): UseQueryResult<ICollectiveFarms[]> =>
    useQuery(collectiveFarmListQueryKey(), async () => collectiveFarmsService.getActiveCollectiveFarms(), {
        staleTime: Infinity,
    });

export default useCollectiveFarmList;
