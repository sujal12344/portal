import { AnyObject } from 'mongoose';

import {
    LegacyPerch,
    LegacyPerchesModel,
    NftOwnershipModel,
    NftsModel,
    Perch,
    PerchesModel,
    VPerch,
    VPerchesModel,
} from '../../../cache-common/models';

import type { Internal, Pagination, Sort } from '../types';
import { join, joinSingle, order, paginate, rebase } from '../utils/aggregate-helpers';
import { totalSizeOf } from '../domain/api';

const projectItem = () => ({
    $project: {
        _id: 0,
        assetId: 1,
        issueHeight: 1,
        createdAt: 1,
        issuer: 1,
        type: 1,
        name: 1,
        originTransactionId: 1,
        owner: '$ownership.owner',
        level: '$props.level',
        available: '$props.available',
        locks: 1,
        connection: 1,
        auction: 1,
    },
});

const getTotalSizeOfItemsForUser = (userAddress: string, $match: AnyObject = {}): Promise<number> => {
    return totalSizeOf(NftOwnershipModel, [
        { $match: { owner: userAddress } },
        ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
        { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS'] } } },
        ...joinSingle({ from: 'duck-connections', on: '$assetId=duck-connections.assetId', to: 'connection' }),
        ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
        { $match },
    ]);
};

const getItemsForUser = (userAddress: string, $match: AnyObject, pagination?: Pagination, sort?: Sort) => {
    return NftOwnershipModel.aggregate([
        { $match: { owner: userAddress } },
        ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
        { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS'] } } },
        ...joinSingle({ from: 'duck-connections', on: '$assetId=duck-connections.assetId', to: 'connection' }),
        ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
        { $match },
        rebase('$nft', { ownership: { owner: '$owner' } }),
        ...joinSingle({ from: 'items-props', on: '$assetId=items-props.assetId', to: 'props' }),
        projectItem(),
        ...order(sort),
        ...paginate(pagination),
    ]).exec();
};

const getTotalSizeOfAvailableItemsForUser = (userAddress: string, $match: AnyObject = {}): Promise<number> => {
    return getTotalSizeOfItemsForUser(userAddress, {
        ...$match,
        'connection': null,
        'locks.0': { $exists: false },
    });
};

const getAvailableItemsForUser = (userAddress: string, $match: AnyObject, pagination?: Pagination, sort?: Sort) => {
    return getItemsForUser(
        userAddress,
        {
            ...$match,
            'connection': null,
            'locks.0': { $exists: false },
        },
        pagination,
        sort,
    );
};

const itemsRepository = {
    getUserPerches: async (userAddress: string): Promise<Perch[]> => {
        return PerchesModel.find({ owner: userAddress }, { _id: false, __v: false });
    },

    getUserLegacyPerches: async (userAddress: string): Promise<LegacyPerch[]> => {
        return LegacyPerchesModel.find({ owner: userAddress }, { _id: false, __v: false });
    },
    getUserVPerches: async (userAddress: string): Promise<VPerch[]> => {
        return VPerchesModel.find({ owner: userAddress }, { _id: false, __v: false });
    },

    getUserMantlesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress, { 'nft.name': 'DUCK-MANTLE-0' });
    },

    getUserMantles: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.MantleEntity[]> => {
        return getItemsForUser(userAddress, { 'nft.name': 'DUCK-MANTLE-0' }, pagination, sort);
    },

    getUserRaceSuitesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress, { 'nft.name': 'ACCESS-RACE' });
    },

    getUserRaceSuites: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getItemsForUser(userAddress, { 'nft.name': 'ACCESS-RACE' }, pagination, sort);
    },

    getUserArGlassesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' });
    },

    getUserArGlasses: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' }, pagination, sort);
    },

    getUserItemsTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress);
    },

    getUserItems: async (userAddress: string, pagination?: Pagination, sort?: Sort): Promise<Internal.ItemEntity[]> => {
        return getItemsForUser(userAddress, {}, pagination, sort);
    },

    getAvailableUserMantlesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress, { 'nft.name': 'DUCK-MANTLE-0' });
    },

    getAvailableUserMantles: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.MantleEntity[]> => {
        return getAvailableItemsForUser(userAddress, { 'nft.name': 'DUCK-MANTLE-0' }, pagination, sort);
    },

    getAvailableUserRaceSuitesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-RACE' });
    },

    getAvailableUserRaceSuites: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-RACE' }, pagination, sort);
    },

    getAvailableUserArGlassesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' });
    },

    getAvailableUserArGlasses: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' }, pagination, sort);
    },

    getAvailableUserItemsTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress);
    },

    getAvailableUserItems: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.ItemEntity[]> => {
        return getAvailableItemsForUser(userAddress, {}, pagination, sort);
    },

    getItems: async (assetIds: string[], pagination?: Pagination, sort?: Sort): Promise<Internal.ItemEntity[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            {
                $match: {
                    assetId: { $in: assetIds as any },
                    type: { $in: ['MANTLE', 'ARTEFACT', 'ACCESS', 'PETE'] as any },
                },
            },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'items-props', on: '$assetId=items-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...joinSingle({ from: 'duck-connections', on: '$assetId=duck-connections.assetId', to: 'connection' }),
            projectItem(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },
};

export default itemsRepository;
