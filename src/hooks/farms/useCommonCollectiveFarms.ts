import { useQuery } from '@tanstack/react-query';

import { CommonCollectiveFarms } from '$shared/services/prices-and-balance';

import pricesBalanceService from '$/services/api/prices-and-balance';

interface UseCommonCollectiveFarms {
    isLoading: boolean;
    farms: CommonCollectiveFarms[];
}

const useCommonCollectiveFarms = (): UseCommonCollectiveFarms => {
    const { isLoading, data: farms = [] } = useQuery<CommonCollectiveFarms[]>({
        queryKey: ['common-collective-farms-data'],
        queryFn: async () => pricesBalanceService.getCommonCollectiveFarms(),
        staleTime: Infinity,
    });

    return {
        isLoading,
        farms,
    };
};

export default useCommonCollectiveFarms;
