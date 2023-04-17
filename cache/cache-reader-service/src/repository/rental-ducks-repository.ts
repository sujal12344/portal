import { RentalDucksModel } from '../../../cache-common/models';
import { RentalDuckStatus } from '../../../cache-common/models/rental-ducks';
import { RentalplaceView } from '../../../cache-common/types';
import { totalSizeOf } from '../domain/api';

import type { Internal, Pagination, RentalDucksFilters, Sort } from '../types';
import { joinSingle, rebase, order, paginate } from '../utils/aggregate-helpers';
import { projectRentalDuck } from './ducks-repository/utils';
const ONE_DAY = 24 * 60 * 60 * 1000;

const EXCLUDE = {
    _id: false,
    __v: false,
};

const getDucksMatch = (filter?: RentalDucksFilters) => {
    const match: any = {};

    if (!filter) {
        return match;
    }

    if (filter.rewardFrom) {
        match.rewardRatio = { $lte: 100 - filter.rewardFrom };
    }

    if (filter.rewardTo) {
        match.rewardRatio = { ...(match.rewardRatio ?? {}), $gte: 100 - filter.rewardTo };
    }

    if (filter.lockTimeInDays) {
        match.lockDuration = { $in: filter.lockTimeInDays.map((lockTimeInDay) => lockTimeInDay * ONE_DAY) };
    }

    if (filter.capacityFrom) {
        match.totalCapacity = { $gte: filter.capacityFrom };
    }
    if (filter.capacityTo) {
        match.totalCapacity = { ...(match.totalCapacity ?? {}), $lte: filter.capacityTo };
    }

    if (filter.status) {
        match.status = filter.status;
    }

    // if (filter.productivityFrom) {
    //     match.eggProduction = { $gte: filter.productivityFrom };
    // }
    // if (filter.productivityTo) {
    //     match.eggProduction = { ...(match.eggProduction ?? {}), $lte: filter.productivityTo };
    // }

    return match;
};

const getDucksMatchOwner = (filter?: RentalDucksFilters) => {
    const match: any = {};

    if (!filter) {
        return match;
    }

    if (filter.owner) {
        match.owner = filter.owner;
    }

    return match;
};

const rentalDucksRepository = {
    getDucks: async (
        filter?: RentalDucksFilters,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.RentalDuck[]> => {
        const match = getDucksMatch(filter);
        const matchOwner = getDucksMatchOwner(filter);

        return RentalDucksModel.aggregate([
            { $match: match },
            ...joinSingle({ from: 'nfts', on: '$duckId=nfts.assetId', to: 'nfts' }),
            rebase('$nfts', {
                rewardRatio: { $subtract: [100, '$rewardRatio'] },
                lockDuration: '$lockDuration',
                lockedAt: '$lockedAt',
                dailyLimit: '$dailyLimit',
                eggProduction: '$eggProduction',
                totalCapacity: '$totalCapacity',
                rarity: '$rarity',
                huntPower: '$huntPower',
                status: '$status',
                rentedAt: '$rentedAt',
                rentedBy: '$rentedBy',
            }),
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            projectRentalDuck(),
            { $match: matchOwner },
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getDucksTotalSize: async (filter?: RentalDucksFilters): Promise<number> => {
        const match = getDucksMatch(filter);
        const matchOwner = getDucksMatchOwner(filter);

        return totalSizeOf(RentalDucksModel, [
            { $match: match },
            ...joinSingle({ from: 'nft-ownerships', on: '$duckId=nft-ownerships.assetId', to: 'ownership' }),
            {
                $project: {
                    owner: '$ownership.owner',
                },
            },
            { $match: matchOwner },
        ]);
    },

    getMyRentedDucks: async (ownerId: string): Promise<Internal.RentalDuck[]> => {
        const match: any = {
            status: RentalDuckStatus.RENTED,
            rentedBy: ownerId,
        };

        return RentalDucksModel.aggregate([
            { $match: match },
            ...joinSingle({ from: 'nfts', on: '$duckId=nfts.assetId', to: 'nfts' }),
            rebase('$nfts', {
                rewardRatio: { $subtract: [100, '$rewardRatio'] },
                lockDuration: '$lockDuration',
                lockedAt: '$lockedAt',
                dailyLimit: '$dailyLimit',
                eggProduction: '$eggProduction',
                totalCapacity: '$totalCapacity',
                rarity: '$rarity',
                huntPower: '$huntPower',
                status: '$status',
                rentedAt: '$rentedAt',
            }),
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            projectRentalDuck(),
        ]).exec();
    },

    getOneDuck: async (duckId: string): Promise<Internal.RentalDuck> => {
        return RentalDucksModel.findOne({ duckId }, EXCLUDE).lean();
    },
};

export default rentalDucksRepository;
