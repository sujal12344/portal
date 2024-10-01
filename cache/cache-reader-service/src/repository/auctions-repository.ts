import { AuctionModel } from '../../../cache-common/models';

import type { AuctionsFilters, Internal, Pagination, Sort } from '../types';
import { join, order, paginateNew, when } from '../utils/aggregate-helpers';

const auctionsRepository = {
    getAuctions: async (
        filters?: AuctionsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AuctionEntityProperPagination[]> => {
        const { auctionIds = [], statuses = [], assetIds = [] } = filters ?? {};

        return AuctionModel.aggregate([
            ...when(auctionIds.length > 0, { $match: { auctionId: { $in: auctionIds as any } } }),
            ...when(assetIds.length > 0, { $match: { assetId: { $in: assetIds as any } } }),
            ...when(statuses.length > 0, { $match: { status: { $in: statuses as any } } }),
            ...join({ from: 'bids', to: 'bids', on: '$auctionId=bids.auctionId' }),
            ...order(sort),
            ...paginateNew(pagination),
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
