import { useQuery } from '@tanstack/react-query';

import { ONE_MINUTE } from '$shared/constants';

import marketService from '$/services/api/market';

export const directMarketItemsQueryKey = (): string[] => ['direct-market', 'items'];

const useDirectMarketItems = () =>
    useQuery({
        queryKey: directMarketItemsQueryKey(),
        queryFn: async () => marketService.fetchMarketItems(),
        staleTime: ONE_MINUTE,
    });

export default useDirectMarketItems;
