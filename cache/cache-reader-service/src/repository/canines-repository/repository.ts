import {
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
    CanineConnectionModel,
    CaninePropsModel,
} from '../../../../cache-common/models';

import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import { join, joinSingle, order, paginate, rebase, when } from '../../utils/aggregate-helpers';
import { totalSizeOf } from '../../domain/api';
import { exists } from '../../utils/guards';
import {
    countCaninesWithSameProp,
    joinActiveAuction,
    joinCanineConnections,
    projectConnection,
    projectCanine,
    rebaseNftWithLocks,
    userCaninesFilters,
} from './utils';
import { configService } from '../../../../cache-common/ConfigService';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const caninesRepository = {
    getCanines: async (assetIds: string[], sort?: Sort, pagination?: Pagination): Promise<Internal.CanineEntity[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'caninesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectCanine(),
            ...order(sort),
            ...paginate(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },
    getUsersCaninesTotalSize: async (addressId: string, filters?: UserAnimalsFilters): Promise<number> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return 0;
        }
        return totalSizeOf(NftOwnershipModel, [
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'CANI' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userCaninesFilters(filters) }),
        ]);
    },

    getUsersCanines: async (
        addressId: string,
        filters?: UserAnimalsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.CanineEntity[]> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return [];
        }
        const { page = 1, size = 16 } = pagination ?? {};

        return NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'CANI' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...when(exists(filters), { $match: userCaninesFilters(filters) }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            projectCanine(),
            ...order(sort),
            ...paginate({ page, size }),
        ]).exec();
    },

    getCaninesOnSaleTotalSize: async (filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'CANI' } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
        ]);
    },

    getCaninesOnSale: async (filters?: {}, sort?: Sort, pagination?: Pagination): Promise<Internal.CanineEntity[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'caninesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...order(sort),
            ...paginate({ page, size }),
            projectCanine(),
        ]).exec();
    },

    getLockedOnDappCanines: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getCaninesProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.CanineProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await caninesRepository.getLockedOnDappCanines(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return CaninePropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', propField: 'genotype' }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedCaninesTotalSize: async (toDApps: string[], filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'canine-props', on: '$nft.assetId=canine-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
        ]);
    },

    getLockedCanines: async (
        toDApps: string[],
        filters?: {},
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.CanineEntity[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...countCaninesWithSameProp({ to: 'caninesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'caninesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            projectCanine(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getCaninesConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await caninesRepository.getLockedOnDappCanines(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return CanineConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { canineId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default caninesRepository;
