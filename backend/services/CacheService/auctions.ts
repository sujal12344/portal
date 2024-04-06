import { CacheApi } from '$shared/types';
import { getMany } from './common';

export const fetchAuctions = async (auctionIds: string[]): Promise<CacheApi.AuctionEntity[]> => {
    const size = 200_000;
    return getMany<CacheApi.AuctionEntity>(`/v1/auctions`, { auctionIds, size });
};
