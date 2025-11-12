import {
    EagleConnectionModel,
    EaglePropsModel,
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import { configService } from '../../../../cache-common/ConfigService';
import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import { join, joinSingle, lookupAuction, order, paginateNew, rebase, when } from '../../utils/aggregate-helpers';
import { exists, isAddress } from '../../utils/guards';
import {
    countEaglesWithSameProp,
    joinActiveAuction,
    joinEagleConnections,
    projectConnection,
    projectEagle,
    projectMarketEagle,
    rebaseNftWithLocks,
    userEaglesFilters,
} from './utils';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const eaglesRepository = {
    getEagles: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'EAGL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'eagle-props', on: '$assetId=eagle-props.assetId', to: 'props' }),
            ...lookupAuction(),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countEaglesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinEagleConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectEagle(),
            ...order(sort),
            ...paginateNew(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },

    getUsersEagles: async (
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
            { $match: { 'nft.type': 'EAGL' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'eagle-props', on: '$assetId=eagle-props.assetId', to: 'props' }),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countEaglesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...when(exists(filters), { $match: userEaglesFilters(filters) }),
            ...joinEagleConnections({ assetIdField: '$assetId' }),
            projectEagle(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]).exec();
    },

    getEaglesOnSale: async (sort?: Sort, pagination?: Pagination): Promise<Internal.AnimalEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'EAGL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'eagle-props', on: '$assetId=eagle-props.assetId', to: 'props' }),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countEaglesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinEagleConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMarketEagle(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ])
            .allowDiskUse(true)
            .option({ maxTimeMS: 60000 })
            .exec();
    },

    getLockedOnDappEagles: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getEaglesProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.AnimalProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await eaglesRepository.getLockedOnDappEagles(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return EaglePropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenotype', propField: 'genotype' }),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedEagles: async (
        toDApps: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.AnimalEntityProperPagination[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'EAGL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'eagle-props', on: '$assetId=eagle-props.assetId', to: 'props' }),
            ...countEaglesWithSameProp({ to: 'animalWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countEaglesWithSameProp({
                to: 'animalWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinEagleConnections({ assetIdField: '$assetId' }),
            projectEagle(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getEaglesConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await eaglesRepository.getLockedOnDappEagles(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return EagleConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { animalId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default eaglesRepository;
