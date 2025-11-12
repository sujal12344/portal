import { configService } from '../../../../cache-common/ConfigService';
import {
    BidModel,
    DuckConnectionModel,
    DuckPropsModel,
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import { totalSizeOf } from '../../domain/api';
import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import {
    groupBy,
    join,
    lookupAuction,
    joinSingle,
    order,
    paginateNew,
    rebase,
    when,
} from '../../utils/aggregate-helpers';
import { exists, isAddress } from '../../utils/guards';
import {
    countDucksWithSameProp,
    joinActiveAuction,
    joinDuckConnections,
    projectConnection,
    projectDuck,
    projectMarketDuck,
    rebaseNftWithLocks,
    userDucksFilters,
} from './utils';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const ducksRepository = {
    getDucksLight: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds }, type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            projectDuck(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getDucks: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds }, type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...lookupAuction(),
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            projectDuck(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getUsersDucks: async (
        addressId: string,
        filters?: UserAnimalsFilters & { rentedByMe?: boolean },
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntityProperPagination[]> => {
        if (!addressId || !isAddress(addressId)) {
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
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            projectDuck(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]);
        return aggregate.exec();
    },

    getDucksOnSale: async (
        sort?: Sort,
        pagination?: Pagination,
        assetIds?: string[],
    ): Promise<Internal.DuckEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            ...when(!!assetIds && assetIds.length > 0, { $match: { assetId: { $in: assetIds } } }),
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMarketDuck(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ])
            .allowDiskUse(true)
            .option({ maxTimeMS: 60000 })
            .exec();
    },

    getFarmStats: async (): Promise<Internal.FarmStats[]> => {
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
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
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
                animalWithSameGenotype: '$animalWithSameGenotype',
                animalWithSameGenesTemplate: '$animalWithSameGenesTemplate',
                connections: '$connections',
                locks: '$locks',
                auction: '$auction',
            }),
            ...order(sort),
        ]).exec();
    },

    getLockedDucksTotalSize: async (toDApps: string[]): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: { $in: toDApps } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'duck-props', on: '$nft.assetId=duck-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true } } },
        ]);
    },

    getLockedDucks: async (
        toDApps: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DuckEntityProperPagination[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'DUCK' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'duck-props', on: '$assetId=duck-props.assetId', to: 'props' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', path: 'props', propField: 'genesTemplate' }),
            ...joinDuckConnections({ assetIdField: '$assetId' }),
            projectDuck(),
            ...order(sort),
            ...paginateNew(pagination),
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
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter } } }),
            ...when(grownFrom.length > 0, { $match: { grownFrom: { $in: grownFrom } } }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenotype', propField: 'genotype' }),
            ...countDucksWithSameProp({ to: 'animalWithSameGenesTemplate', propField: 'genesTemplate' }),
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
            ...when(assetIdsFilter.length > 0, { $match: { duckId: { $in: assetIdsFilter } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default ducksRepository;
