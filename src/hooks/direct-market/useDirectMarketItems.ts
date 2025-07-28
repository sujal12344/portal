import { useQuery, UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import type { ArtefactType, DirectMarketItemData } from '$shared/types';

import marketService from '$/services/api/market';

export const directMarketItemsQueryKey = (): string[] => ['direct-market', 'items'];

const useDirectMarketItems = (): UseQueryResult<Map<ArtefactType, DirectMarketItemData>> =>
    useQuery(directMarketItemsQueryKey(), async () => marketService.fetchMarketItems(), {
        staleTime: ONE_MINUTE,
    });

export default useDirectMarketItems;
