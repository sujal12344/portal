import { AuctionModel } from '../../../cache-common/models';

import type { Internal, AuctionsFilters, Pagination, Sort } from '../types';
import { join, order, paginate, when } from '../utils/aggregate-helpers';
import { totalSizeOf } from '../domain/api';

const auctionsRepository = {
    getAuctionsTotalSize: async (filters?: AuctionsFilters): Promise<number> => {
        const { auctionIds = [], statuses = [], assetIds = [] } = filters ?? {};

        return totalSizeOf(AuctionModel, [
            ...when(auctionIds.length > 0, { $match: { auctionId: { $in: auctionIds as any } } }),
            ...when(assetIds.length > 0, { $match: { assetId: { $in: assetIds as any } } }),
            ...when(statuses.length > 0, { $match: { status: { $in: statuses as any } } }),
        ]);
    },

    getAuctions: async (
        filters?: AuctionsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AuctionEntity[]> => {
        const { auctionIds = [], statuses = [], assetIds = [] } = filters ?? {};

        return AuctionModel.aggregate([
            ...when(auctionIds.length > 0, { $match: { auctionId: { $in: auctionIds as any } } }),
            ...when(assetIds.length > 0, { $match: { assetId: { $in: assetIds as any } } }),
            ...when(statuses.length > 0, { $match: { status: { $in: statuses as any } } }),
            ...join({ from: 'bids', to: 'bids', on: '$auctionId=bids.auctionId' }),
            ...order(sort),
            ...paginate(pagination),
            {
                $lookup: {
                    from: 'nfts',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'nft',
                },
            },
            {
                $unwind: {
                    path: '$nft',
                    preserveNullAndEmptyArrays: false,
                },
            },
            {
                $addFields: {
                    type: '$nft.type',
                },
            },
            {
                $unset: 'nft',
            },
            { $unset: ['_id', '__v'] },
        ]);
    },
};

export default auctionsRepository;
