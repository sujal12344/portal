import { AnyObject, PipelineStage } from 'mongoose';

import {
    LegacyPerch,
    LegacyPerchesModel,
    LockedNftsModel,
    Nft,
    NftOwnershipModel,
    NftsModel,
    Perch,
    PerchesModel,
    VPerch,
    VPerchesModel,
} from '../../../cache-common/models';

import { totalSizeOf } from '../domain/api';
import type { Internal, Pagination, Sort } from '../types';
import { join, joinSingle, order, paginateNew, rebase } from '../utils/aggregate-helpers';
import { joinActiveAuction } from './canines-repository/utils';
import { configService } from '../../../cache-common/ConfigService';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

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
    },
});

const getTotalSizeOfItemsForUser = (userAddress: string, $match: AnyObject = {}): Promise<number> => {
    return totalSizeOf(NftOwnershipModel, [
        { $match: { owner: userAddress } },
        ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
        { $match: { 'nft.type': { $in: ['MANTLE', 'ARTEFACT', 'ACCESS'] } } },
        ...joinSingle({ from: 'item-connections', on: '$assetId=item-connections.assetId', to: 'connection' }),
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
        ...joinSingle({ from: 'item-connections', on: '$assetId=item-connections.assetId', to: 'connection' }),
        ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
        { $match },
        rebase('$nft', { ownership: { owner: '$owner' } }),
        ...joinSingle({ from: 'items-props', on: '$assetId=items-props.assetId', to: 'props' }),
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

    getUserLegacyPerches: async (userAddress: string): Promise<LegacyPerch[]> => {
        return LegacyPerchesModel.find({ owner: userAddress }, { _id: false, __v: false });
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

    getUserItems: async (userAddress: string, pagination?: Pagination, sort?: Sort): Promise<Internal.ItemEntity[]> => {
        return getItemsForUser(userAddress, {}, pagination, sort)[0].data;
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
    ): Promise<Internal.ItemEntity[]> => {
        return getAvailableItemsForUser(userAddress, {}, pagination, sort)[0].data;
    },

    getItems: async (
        assetIds: string[],
        pagination?: Pagination,
        sort?: Sort,
    ): Promise<Internal.ItemEntityProperPagination[]> => {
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
            ...joinSingle({ from: 'item-connections', on: '$assetId=item-connections.assetId', to: 'connection' }),
            projectItem(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getOneItemData: async (assetId: string): Promise<Nft> =>
        NftsModel.findOne({ assetId, type: { $in: ['MANTLE', 'ARTEFACT', 'ACCESS', 'PETE'] } }).exec(),

    getItemsOnSale: async (sort?: Sort, pagination?: Pagination): Promise<Internal.ItemEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'ARTEFACT' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMarketItem(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]).exec();
    },
};

export default itemsRepository;
