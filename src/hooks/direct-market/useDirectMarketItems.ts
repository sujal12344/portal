import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { ArtefactType, DirectMarketItemData } from '$shared/types';

import { ONE_MINUTE } from '$shared/constants';

import marketService from '$/services/api/market';

export const directMarketItemsQueryKey = (): string[] => ['direct-market', 'items'];

const useDirectMarketItems = (): UseQueryResult<Map<ArtefactType, DirectMarketItemData>> =>
    useQuery({
        queryKey: directMarketItemsQueryKey(),
        queryFn: async () => marketService.fetchMarketItems(),
        staleTime: ONE_MINUTE,
    });

export default useDirectMarketItems;
