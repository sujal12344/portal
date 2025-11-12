import {
    CanineConnectionModel,
    CaninePropsModel,
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import { configService } from '../../../../cache-common/ConfigService';
import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import { join, lookupAuction, joinSingle, order, paginateNew, rebase, when } from '../../utils/aggregate-helpers';
import { exists, isAddress } from '../../utils/guards';
import {
    countCaninesWithSameProp,
    joinActiveAuction,
    joinCanineConnections,
    projectCanine,
    projectConnection,
    rebaseNftWithLocks,
    userCaninesFilters,
    projectMarketCanine,
} from './utils';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const caninesRepository = {
    getCanines: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'CANI' } },

            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...join({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...lookupAuction(),
            ...countCaninesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            projectCanine(),
            ...order(sort),
            ...paginateNew(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },

    getUsersCanines: async (
        addressId: string,
        filters?: UserAnimalsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        if (!addressId || !isAddress(addressId)) {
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
            ...countCaninesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...when(exists(filters), { $match: userCaninesFilters(filters) }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            projectCanine(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]).exec();
    },

    getCaninesOnSale: async (
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...countCaninesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMarketCanine(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ])
            .allowDiskUse(true)
            .option({ maxTimeMS: 60000 })
            .exec();
    },

    getLockedOnDappCanines: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getCaninesProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.AnimalProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await caninesRepository.getLockedOnDappCanines(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return CaninePropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countCaninesWithSameProp({ to: 'animalWithSameGenotype', propField: 'genotype' }),
            ...countCaninesWithSameProp({ to: 'animalWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedCanines: async (
        toDApps: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'CANI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'canine-props', on: '$assetId=canine-props.assetId', to: 'props' }),
            ...countCaninesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countCaninesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinCanineConnections({ assetIdField: '$assetId' }),
            projectCanine(),
            ...order(sort),
            ...paginateNew(pagination),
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
            ...when(assetIdsFilter.length > 0, { $match: { animalId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default caninesRepository;
