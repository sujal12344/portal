import { CacheApi } from '$shared/types';
import { get, getMany } from './common';

export const fetchAuctions = async (auctionIds: string[]): Promise<CacheApi.AuctionEntity[]> => {
    const size = 200_000;
    return getMany<CacheApi.AuctionEntity>(`/v1/auctions`, { auctionIds, size });
};

export const fetchAuctionByNftId = async (nftId: string, status?: string[]): Promise<CacheApi.AuctionEntity> =>
    get<CacheApi.AuctionEntity>(`/v1/auctions/nfts/${nftId}`, { status });

export const fetchUserOpenBids = async (address: string): Promise<CacheApi.Bid[]> =>
    get<CacheApi.Bid[]>(`/v1/addresses/${address}/bids`);
