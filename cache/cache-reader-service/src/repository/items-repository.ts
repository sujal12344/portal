import { AnyObject, PipelineStage } from 'mongoose';

import {
    ItemPropsModel,
    ItemsProps,
    LockedNftsModel,
    NftOwnershipModel,
    Perch,
    PerchesModel,
    VPerch,
    VPerchesModel,
} from '../../../cache-common/models';

import { totalSizeOf } from '../domain/api';
import type { Internal, Pagination, Sort } from '../types';
import { join, lookupAuction, joinSingle, order, paginateNew } from '../utils/aggregate-helpers';
import { joinActiveAuction } from './canines-repository/utils';
import { configService } from '../../../cache-common/ConfigService';
import { ItemEntityProperPagination } from '../types/internal-entities';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');
const WEARABLES_DAPP_ADDRESS = configService.getValue('WEARABLES_DAPP_ADDRESS');

const projectItem = () => ({
    $project: {
        _id: 0,
        assetId: 1,
        issueHeight: '$nft.issueHeight',
        createdAt: '$nft.createdAt',
        issuer: '$nft.issuer',
        type: '$nft.type',
        name: '$nft.name',
        originTransactionId: '$nft.originTransactionId',
        lockedIn: '$lock.dApp',
        owner: 1,
        boostValue: '$booster.value',
        level: '$props.level',
        mantleId: '$props.assetId',
        eggInvested: '$props.eggInvested',
        available: '$props.available',
        auction: 1,
    },
});

export const projectMarketItem = (): PipelineStage => ({
    $project: {
        _id: 0,
        assetId: 1,
        name: '$nft.name',
        issuer: '$nft.issuer',
        owner: '$ownership.owner',
        auction: {
            auctionId: '$auction.auctionId',
            currency: '$auction.currency',
            description: '$auction.description',
            instantPrice: '$auction.instantPrice',
            startPrice: '$auction.startPrice',
            startedAt: '$auction.startedAt',
            status: '$auction.status',
            bids: '$auction.bids',
        },
        boostValue: '$booster.value',
        level: '$props.level',
    },
});

const getTotalSizeOfItemsForUser = (userAddress: string, $match: AnyObject = {}): Promise<number> => {
    return totalSizeOf(NftOwnershipModel, [
        { $match: { owner: userAddress } },
        ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
        { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS'] } } },
        ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
        { $match },
    ]);
};

const getItemsForUser = (
    userAddress: string,
    $match: AnyObject,
    pagination?: Pagination,
    sort?: Sort,
): Promise<Internal.ItemEntityProperPagination[]> => {
    return NftOwnershipModel.aggregate([
        { $match: { owner: userAddress } },
        ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
        { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS'] } } },
        ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
        {
            $addFields: {
                lock: { $arrayElemAt: ['$locks', 0] },
            },
        },
        {
            $match: {
                'lock.dApp': { $ne: WEARABLES_DAPP_ADDRESS },
            },
        },
        { $match },
        ...joinSingle({ from: 'items-props', on: '$assetId=items-props.nftAssetId', to: 'props' }),
        {
            $match: {
                $or: [{ 'nft.name': { $ne: 'DUCK-MANTLE-0' } }, { 'props.excluded': { $ne: false } }],
            },
        },
        ...joinSingle({ from: 'items-booster', on: '$nft.name=items-booster.name', to: 'booster' }),
        projectItem(),
        ...order(sort),
        ...paginateNew(pagination),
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

    getUserVPerches: async (userAddress: string): Promise<VPerch[]> => {
        return VPerchesModel.find({ owner: userAddress }, { _id: false, __v: false });
    },

    getUserMantlesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress, { 'nft.name': 'ITEM-MANTLE-0' });
    },

    getUserMantles: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.MantleEntity[]> => {
        return getItemsForUser(userAddress, { 'nft.name': 'ITEM-MANTLE-0' }, pagination, sort)[0].data;
    },

    getUserArGlassesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' });
    },

    getUserArGlasses: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' }, pagination, sort)[0].data;
    },

    getUserItemsTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfItemsForUser(userAddress);
    },

    getUserItems: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.ItemEntityProperPagination[]> => {
        return getItemsForUser(userAddress, {}, pagination, sort);
    },

    getAvailableUserMantlesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress, { 'nft.name': 'ITEM-MANTLE-0' });
    },

    getAvailableUserMantles: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.MantleEntity[]> => {
        return getAvailableItemsForUser(userAddress, { 'nft.name': 'ITEM-MANTLE-0' }, pagination, sort)[0].data;
    },

    getAvailableUserArGlassesTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' });
    },

    getAvailableUserArGlasses: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.AccessItemEntity[]> => {
        return getAvailableItemsForUser(userAddress, { 'nft.name': 'ACCESS-HUNT' }, pagination, sort)[0].data;
    },

    getAvailableUserItemsTotalSize: async (userAddress: string): Promise<number> => {
        return getTotalSizeOfAvailableItemsForUser(userAddress);
    },

    getAvailableUserItems: async (
        userAddress: string,
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<ItemEntityProperPagination[]> => {
        return getAvailableItemsForUser(userAddress, {}, pagination, sort);
    },

    getItems: async (
        assetIds: string[],
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.ItemEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftOwnershipModel.aggregate([
            {
                $match: {
                    assetId: { $in: assetIds as any },
                },
            },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS', 'PETE'] } } },
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            {
                $addFields: {
                    lock: { $arrayElemAt: ['$locks', 0] },
                },
            },
            ...joinSingle({ from: 'items-props', on: '$assetId=items-props.nftAssetId', to: 'props' }),
            ...lookupAuction(),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...joinSingle({ from: 'items-booster', on: '$nft.name=items-booster.name', to: 'booster' }),
            projectItem(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getItemsOnSale: async (sort?: Sort, pagination?: Pagination): Promise<Internal.ItemEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': { $in: ['ARTEFACT', 'PETE', 'MANTLE'] } } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'items-props', on: '$assetId=items-props.nftAssetId', to: 'props' }),
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            {
                $lookup: {
                    from: 'items-booster',
                    localField: 'nft.name',
                    foreignField: 'name',
                    as: 'booster',
                },
            },
            { $unwind: { path: '$booster', preserveNullAndEmptyArrays: true } },
            projectMarketItem(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ])
            .allowDiskUse(true)
            .option({ maxTimeMS: 60000 })
            .exec();
    },

    getUserFreeMantles: async (userAddress: string): Promise<ItemsProps[]> => {
        return ItemPropsModel.find({ owner: userAddress, status: 'FREE', excluded: false }, { _id: false, __v: false });
    },
};

export default itemsRepository;
