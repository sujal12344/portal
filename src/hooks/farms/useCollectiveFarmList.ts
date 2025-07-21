import { useQuery } from '@tanstack/react-query';

import collectiveFarmsService from '$/services/api/collective-farm';

const collectiveFarmListQueryKey = (): string[] => ['collective-farms'];

const useCollectiveFarmList = () =>
    useQuery({
        queryKey: collectiveFarmListQueryKey(),
        queryFn: async () => collectiveFarmsService.getActiveCollectiveFarms(),
        staleTime: Infinity,
    });

export default useCollectiveFarmList;
