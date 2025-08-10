import { useQuery } from '@tanstack/react-query';

import scanService from '$/services/api/scan';

interface IUseDuckMarketPrice {
    canBreed: boolean;
    hasAchievements: boolean;
    genes: string;
    nftId: string;
    rarity: number;
}

const useDuckMarketPrice = (params: IUseDuckMarketPrice) => {
    const { rarity, canBreed, hasAchievements, genes, nftId } = params;

    return useQuery({
        queryKey: ['duck-market-price', nftId],
        queryFn: async () => scanService.fetchDuckMarketPrice(rarity, canBreed, hasAchievements, genes),
        staleTime: Infinity,
    });
};

export default useDuckMarketPrice;
