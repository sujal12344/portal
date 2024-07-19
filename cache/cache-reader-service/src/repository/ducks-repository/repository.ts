import { configService } from '../../../../cache-common/ConfigService';
import {
    BidModel,
    DuckConnectionModel,
    DuckPropsModel,
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import type { Internal, Pagination, Sort, UserDucksFilters } from '../../types';
import { groupBy, join, joinSingle, order, paginate, rebase, when } from '../../utils/aggregate-helpers';
import { totalSizeOf } from '../../domain/api';
import { exists } from '../../utils/guards';
import {
    countDucksWithSameProp,
    joinActiveAuction,
    joinDuckConnections,
    projectConnection,
    projectDuck,
    rebaseNftWithLocks,
    userDucksFilters,
} from './utils';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const ducksRepository = {
    getDucks: async (assetIds: string[], sort?: Sort, pagination?: Pagination): Promise<Internal.DuckEntity[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectDuck(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getUsersDucksTotalSize: async (addressId: string, filters?: UserDucksFilters): Promise<number> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return 0;
        }
        return totalSizeOf(NftOwnershipModel, [
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userDucksFilters(filters) }),
        ]);
    },

    getUsersDucks: async (
        addressId: string,
        filters?: UserDucksFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntity[]> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return [];
        }
        const { page = 1, size = 16 } = pagination ?? {};
        const aggregate = NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userDucksFilters(filters) }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            projectDuck(),
            ...order(sort),
            ...paginate({ page, size }),
        ]);
        return aggregate.exec();
    },

    getDucksOnSaleTotalSize: async (filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'DUCK' } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
        ]);
    },

    getDucksOnSale: async (filters?: {}, sort?: Sort, pagination?: Pagination): Promise<Internal.DuckEntity[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...order(sort),
            ...paginate({ page, size }),
            projectDuck(),
        ]).exec();
    },

    getFarmStats: async (filters?: {}, sort?: Sort, pagination?: Pagination): Promise<Internal.FarmStats[]> => {
        return LockedNftsModel.aggregate([
            {
                $group: { _id: '$dApp', count: { $sum: 1 } },
            },
        ]).exec();
    },

    getOpenedBidDucks: async (author: string, sort?: Sort): Promise<Internal.DuckEntity[]> => {
        return BidModel.aggregate([
            { $match: { author, status: 'open' } },
            groupBy('$auctionId'),
            ...joinSingle({ from: 'auctions', on: '$_id=auctions.auctionId', to: 'auction' }),
            ...joinSingle({ from: 'nfts', on: '$auction.assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            ...joinSingle({ from: 'duck-props', on: '$nft.assetId=duck-props.assetId', to: 'props' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...join({ from: 'locked-nfts', on: '$nft.assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinDuckConnections({ assetIdField: '$nft.assetId' }),
            rebase('$nft', {
                owner: author,
                genotype: '$props.genotype',
                generation: '$props.generation',
                color: '$props.color',
                offspring: '$props.offspring',
                parents: '$props.parents',
                issueNumber: '$props.issueNumber',
                achievements: '$props.achievements',
                grownFrom: '$props.grownFrom',
                ducksWithSameGenotype: '$ducksWithSameGenotype',
                ducksWithSameGenesTemplate: '$ducksWithSameGenesTemplate',
                connections: '$connections',
                locks: '$locks',
                auction: '$auction',
            }),
            ...order(sort),
        ]).exec();
    },

    getLockedDucksTotalSize: async (toDApps: string[], filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'duck-props', on: '$nft.assetId=duck-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
        ]);
    },

    getLockedDucks: async (
        toDApps: string[],
        filters?: {},
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntity[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            projectDuck(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getDuckAmountsByGenotype: async () => {
        return DuckPropsModel.aggregate([
            groupBy('$genotype', { key: { $first: '$genotype' }, amount: { $sum: 1 } }),
        ]).exec();
    },

    getDuckAmountsByColor: async () => {
        return DuckPropsModel.aggregate([groupBy('$color', { key: { $first: '$color' }, amount: { $sum: 1 } })]).exec();
    },

    getDuckAmountsByGeneration: async () => {
        return DuckPropsModel.aggregate([
            groupBy('$generation', { key: { $first: '$generation' }, amount: { $sum: 1 } }),
        ]).exec();
    },

    getLockedOnDappDucks: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getDucksProps: async (filters: {
        assetIds?: string[];
        grownFrom?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.DuckProps[]> => {
        const { assetIds = [], grownFrom = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await ducksRepository.getLockedOnDappDucks(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return DuckPropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...when(grownFrom.length > 0, { $match: { grownFrom: { $in: grownFrom as any } } }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenotype', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'ducksWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getDucksConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await ducksRepository.getLockedOnDappDucks(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return DuckConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { duckId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default ducksRepository;
