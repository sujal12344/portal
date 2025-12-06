import {
    BullConnectionModel,
    BullPropsModel,
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import { configService } from '../../../../cache-common/ConfigService';
import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import { join, joinSingle, lookupAuction, order, paginateNew, rebase, when } from '../../utils/aggregate-helpers';
import { exists, isAddress } from '../../utils/guards';
import {
    countBullsWithSameProp,
    joinActiveAuction,
    joinBullConnections,
    projectBull,
    projectConnection,
    projectMarketBull,
    rebaseNftWithLocks,
    userBullsFilters,
} from './utils';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const bullsRepository = {
    getBulls: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'BULL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'bull-props', on: '$assetId=bull-props.assetId', to: 'props' }),
            ...lookupAuction(),
            ...countBullsWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countBullsWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinBullConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectBull(),
            ...order(sort),
            ...paginateNew(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },

    getUsersBulls: async (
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
            { $match: { 'nft.type': 'BULL' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'bull-props', on: '$assetId=bull-props.assetId', to: 'props' }),
            ...countBullsWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countBullsWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...when(exists(filters), { $match: userBullsFilters(filters) }),
            ...joinBullConnections({ assetIdField: '$assetId' }),
            projectBull(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]).exec();
    },

    getBullsOnSale: async (sort?: Sort, pagination?: Pagination): Promise<Internal.AnimalEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'BULL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'bull-props', on: '$assetId=bull-props.assetId', to: 'props' }),
            ...countBullsWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countBullsWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinBullConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMarketBull(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ])
            .allowDiskUse(true)
            .option({ maxTimeMS: 60000 })
            .exec();
    },

    getLockedOnDappBulls: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getBullsProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.AnimalProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await bullsRepository.getLockedOnDappBulls(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return BullPropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countBullsWithSameProp({ to: 'animalWithSameGenotype', propField: 'genotype' }),
            ...countBullsWithSameProp({ to: 'animalWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedBulls: async (
        toDApps: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'BULL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'bull-props', on: '$assetId=bull-props.assetId', to: 'props' }),
            ...countBullsWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countBullsWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinBullConnections({ assetIdField: '$assetId' }),
            projectBull(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getBullsConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await bullsRepository.getLockedOnDappBulls(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return BullConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { animalId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default bullsRepository;
