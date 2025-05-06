import { AuctionModel, BidModel } from '../../../cache-common/models';

import type { AuctionsFilters, Internal, Sort } from '../types';
import { join, joinSingle, order, when } from '../utils/aggregate-helpers';

const auctionsRepository = {
    getAuctions: async (
        filters?: AuctionsFilters,
        sort?: Sort,
        // pagination?: Pagination,
    ): Promise<Internal.AuctionEntity[]> => {
        const { auctionIds = [], statuses = [], assetIds = [] } = filters ?? {};

        return AuctionModel.aggregate([
            ...when(auctionIds.length > 0, { $match: { auctionId: { $in: auctionIds } } }),
            ...when(assetIds.length > 0, { $match: { assetId: { $in: assetIds } } }),
            ...when(statuses.length > 0, { $match: { status: { $in: statuses } } }),
            ...join({ from: 'bids', to: 'bids', on: '$auctionId=bids.auctionId' }),
            ...order(sort),
            // ...paginateNew(pagination),
            ...joinSingle({ from: 'nfts', to: 'nfts', on: '$assetId=nfts.assetId' }),
            {
                $addFields: {
                    mergedData: { $mergeObjects: ['$nfts', '$$ROOT'] },
                },
            },
            {
                $replaceRoot: { newRoot: '$mergedData' },
            },
            {
                $unset: 'nfts',
            },
            { $unset: ['_id', '__v'] },
        ]).then((results) => results.reverse());
    },

    getUserOpenBids: async (address: string): Promise<Internal.BidEntity[]> => {
        return BidModel.find(
            { author: address, status: 'open' },
            { bidId: 1, auctionId: 1, amount: 1, author: 1 },
        ).exec();
    },
};

export default auctionsRepository;
