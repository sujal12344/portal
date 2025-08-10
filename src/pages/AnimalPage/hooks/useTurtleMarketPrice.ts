import { useQuery, UseQueryResult } from '@tanstack/react-query';

import type { IMarketPrice } from '$shared/types';

import scanService from '$/services/api/scan';

interface IUseDuckMarketPrice {
    canBreed: boolean;
    hasAchievements: boolean;
    genes: string;
    nftId: string;
    rarity: number;
}

const useTurtleMarketPrice = (params: IUseDuckMarketPrice): UseQueryResult<IMarketPrice> => {
    const { rarity, canBreed, hasAchievements, genes, nftId } = params;

    return useQuery({
        queryKey: ['turtle-market-price', nftId],
        queryFn: async () => scanService.fetchDuckMarketPrice(rarity, canBreed, hasAchievements, genes),
        staleTime: Infinity,
    });
};

export default useTurtleMarketPrice;
