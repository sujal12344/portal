import type { AuctionsFilters, Internal, NftsAuctionsFilters, Paged, Pagination, Sort } from '../types';
import auctionsRepository from '../repository/auctions-repository';
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';
import BadRequestException from '../exceptions/BadRequestException';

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
): Promise<Paged<Internal.AuctionEntity>> => {
    if (!assetId) {
        throw new BadRequestException(`[GET NFTS AUCTION] Requires assetId to be defined, got ${assetId} instead`);
    }
    const auctions = await auctionsRepository.getAuctions({ assetIds: [assetId], ...filters }, sort);

    return {
        data: auctions[0].data,
        pagination: {
            page: 1,
            pageSize: auctions.length,
            totalSize: auctions.length,
        },
    };
};

export const getAuctions = async (
    filters?: AuctionsFilters,
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<Internal.AuctionEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    const [auctions] = await Promise.all([auctionsRepository.getAuctions(filters, sort, { page, size })]);

    return {
        data: auctions[0].data,
        pagination: {
            page,
            pageSize: size,
            totalSize: auctions[0].metadata[0]?.totalCount ?? 0,
        },
    };
};
