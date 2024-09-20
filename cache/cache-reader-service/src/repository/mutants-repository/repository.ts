import {
    LockedNftsModel,
    MutantConnectionModel,
    MutantPropsModel,
    NftOwnershipModel,
    NftsModel,
} from '../../../../cache-common/models';

import type { Internal, Pagination, Sort } from '../../types';
import { join, joinSingle, order, paginate, rebase, when } from '../../utils/aggregate-helpers';
import { totalSizeOf } from '../../domain/api';
import { exists } from '../../utils/guards';
import {
    countMutantsWithSameProp,
    joinActiveAuction,
    joinMutantConnections,
    projectConnection,
    projectMutant,
    rebaseNftWithLocks,
    userMutantsFilters,
} from './utils';
import { configService } from '../../../../cache-common/ConfigService';
import { UserMutantsFilters } from '../../types/mutants-api';
import { MutantProps } from '../../types/internal-entities';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const mutantsRepository = {
    getMutants: async (assetIds: string[], sort?: Sort, pagination?: Pagination): Promise<Internal.MutantEntity[]> => {
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'MTNT' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'mutant-props', on: '$assetId=mutant-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countMutantsWithSameProp({
                to: 'mutantsWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinMutantConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectMutant(),
            ...order(sort),
            ...paginate(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },

    getAllMutants: async (): Promise<MutantProps[]> => {
        return MutantPropsModel.find({
            color: { $exists: true },
            description: { $exists: true },
            generation: { $exists: true },
            genesTemplate: { $exists: true },
            genotype: { $exists: true },
            issueNumber: { $exists: true },
        });
    },

    getUsersMutantsTotalSize: async (addressId: string, filters?: UserMutantsFilters): Promise<number> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return 0;
        }
        return totalSizeOf(NftOwnershipModel, [
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'MTNT' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'mutant-props', on: '$assetId=mutant-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userMutantsFilters(filters) }),
        ]);
    },

    getUsersMutants: async (
        addressId: string,
        filters?: UserMutantsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.MutantEntity[]> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return [];
        }
        const { page = 1, size = 16 } = pagination ?? {};

        return NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'MTNT' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'mutant-props', on: '$assetId=mutant-props.assetId', to: 'props' }),
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countMutantsWithSameProp({
                to: 'mutantsWithSameGenotypeTemplate',
                path: 'props',
                propField: 'genotype',
            }),
            ...when(exists(filters), { $match: userMutantsFilters(filters) }),
            ...joinMutantConnections({ assetIdField: '$assetId' }),
            projectMutant(),
            ...order(sort),
            ...paginate({ page, size }),
        ]).exec();
    },

    getMutantsOnSaleTotalSize: async (filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'MTNT' } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
        ]);
    },

    getMutantsOnSale: async (filters?: {}, sort?: Sort, pagination?: Pagination): Promise<Internal.MutantEntity[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'MTNT' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'mutant-props', on: '$assetId=mutant-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countMutantsWithSameProp({
                to: 'mutantsWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinMutantConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...order(sort),
            ...paginate({ page, size }),
            projectMutant(),
        ]).exec();
    },

    getLockedOnDappMutants: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getMutantsProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.MutantProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await mutantsRepository.getLockedOnDappMutants(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return MutantPropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenotype', propField: 'genotype' }),
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedMutantsTotalSize: async (toDApps: string[], filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'MTNT' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'mutant-props', on: '$nft.assetId=mutant-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
        ]);
    },

    getLockedMutants: async (
        toDApps: string[],
        filters?: {},
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.MutantEntity[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'MTNT' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'mutant-props', on: '$assetId=mutant-props.assetId', to: 'props' }),
            ...countMutantsWithSameProp({ to: 'mutantsWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countMutantsWithSameProp({
                to: 'mutantsWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinMutantConnections({ assetIdField: '$assetId' }),
            projectMutant(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getMutantsConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await mutantsRepository.getLockedOnDappMutants(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return MutantConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { mutantId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default mutantsRepository;
