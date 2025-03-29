import { withFallbackPaging } from '../domain/api';
import BadRequestException from '../exceptions/BadRequestException';
import NotFoundException from '../exceptions/NotFoundException';
import auctionsRepository from '../repository/auctions-repository';
import type { AuctionsFilters, Internal, NftsAuctionsFilters, Paged, Pagination, Sort } from '../types';

export const getAuction = async (auctionId: string) => {
    const [auction] = await auctionsRepository.getAuctions({ auctionIds: [auctionId] });

    if (!auction) {
        throw new NotFoundException(`Cannot find auction with id ${auctionId}`);
    }

    return auction as unknown as Internal.AuctionEntity;
};

export const getNftsAuctions = async (
    assetId: string,
    filters?: NftsAuctionsFilters,
    sort?: Sort,
): Promise<Internal.AuctionEntity> => {
    if (!assetId) {
        throw new BadRequestException(`[GET NFTS AUCTION] Requires assetId to be defined, got ${assetId} instead`);
    }
    const auctions = await auctionsRepository.getAuctions({ assetIds: [assetId], ...filters }, sort);

    return auctions[0];
};

export const getAuctions = async (
    filters?: AuctionsFilters,
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<Internal.AuctionEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    const [auctions] = await Promise.all([auctionsRepository.getAuctions(filters, sort)]);

    return {
        data: auctions,
        pagination: {
            page,
            pageSize: size,
            totalSize: auctions.length,
        },
    };
};

export const getUserOpenBids = async (address: string): Promise<Internal.BidEntity[]> => {
    const userBids = await auctionsRepository.getUserOpenBids(address);

    return userBids;
};
