import {
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
    FelineConnectionModel,
    FelinePropsModel,
} from '../../../../cache-common/models';

import type { Internal, Pagination, Sort, UserAnimalsFilters } from '../../types';
import { join, joinSingle, order, paginateNew, rebase, when } from '../../utils/aggregate-helpers';
import { totalSizeOf } from '../../domain/api';
import { exists, isAddress } from '../../utils/guards';
import {
    countFelinesWithSameProp,
    joinActiveAuction,
    joinFelineConnections,
    projectConnection,
    projectFeline,
    rebaseNftWithLocks,
    userFelinesFilters,
} from './utils';
import { configService } from '../../../../cache-common/ConfigService';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const felinesRepository = {
    getFelines: async (
        assetIds: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.FelineEntityProperPagination[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'FELI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'feline-props', on: '$assetId=feline-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countFelinesWithSameProp({
                to: 'felinesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinFelineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectFeline(),
            ...order(sort),
            ...paginateNew(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },

    getUsersFelines: async (
        addressId: string,
        filters?: UserAnimalsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.FelineEntityProperPagination[]> => {
        if (!addressId || !isAddress(addressId)) {
            return [];
        }
        const { page = 1, size = 16 } = pagination ?? {};

        return NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'FELI' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'feline-props', on: '$assetId=feline-props.assetId', to: 'props' }),
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countFelinesWithSameProp({
                to: 'felinesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...when(exists(filters), { $match: userFelinesFilters(filters) }),
            ...joinFelineConnections({ assetIdField: '$assetId' }),
            projectFeline(),
            ...order(sort),
            ...paginateNew({ page, size }),
        ]).exec();
    },

    getFelinesOnSale: async (
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.FelineEntityProperPagination[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'FELI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'feline-props', on: '$assetId=feline-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countFelinesWithSameProp({
                to: 'felinesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinFelineConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...order(sort),
            ...paginateNew({ page, size }),
            projectFeline(),
        ]).exec();
    },

    getLockedOnDappFelines: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getFelinesProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.FelineProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await felinesRepository.getLockedOnDappFelines(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return FelinePropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenotype', propField: 'genotype' }),
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedFelines: async (
        toDApps: string[],
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.FelineEntityProperPagination[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'FELI' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'feline-props', on: '$assetId=feline-props.assetId', to: 'props' }),
            ...countFelinesWithSameProp({ to: 'felinesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countFelinesWithSameProp({
                to: 'felinesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinFelineConnections({ assetIdField: '$assetId' }),
            projectFeline(),
            ...order(sort),
            ...paginateNew(pagination),
        ]).exec();
    },

    getFelinesConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await felinesRepository.getLockedOnDappFelines(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return FelineConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { felineId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default felinesRepository;
