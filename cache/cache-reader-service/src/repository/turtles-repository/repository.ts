import {
    LockedNftsModel,
    NftOwnershipModel,
    NftsModel,
    TurtleConnectionModel,
    TurtlePropsModel,
} from '../../../../cache-common/models';

import type { Internal, Pagination, Sort, UserTurtlesFilters } from '../../types';
import { join, joinSingle, order, paginate, rebase, when } from '../../utils/aggregate-helpers';
import { totalSizeOf } from '../../domain/api';
import { exists } from '../../utils/guards';
import {
    projectTurtle,
    joinTurtleConnections,
    userTurtlesFilters,
    countTurtlesWithSameProp,
    rebaseNftWithLocks,
    joinActiveAuction,
    projectConnection,
} from './utils';
import { configService } from '../../../../cache-common/ConfigService';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

const turtlesRepository = {
    getTurtles: async (assetIds: string[], sort?: Sort, pagination?: Pagination): Promise<Internal.TurtleEntity[]> => {
        console.log('assetIds', assetIds);
        if (assetIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            { $match: { assetId: { $in: assetIds as any }, type: 'TRTL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'turtle-props', on: '$assetId=turtle-props.assetId', to: 'props' }),
            ...joinSingle({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
            ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countTurtlesWithSameProp({
                to: 'turtlesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinTurtleConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            projectTurtle(),
            ...order(sort),
            ...paginate(pagination),
        ])
            .exec()
            .catch((err) => {
                console.error('errerr', err);
            }) as any;
    },
    getUsersTurtlesTotalSize: async (addressId: string, filters?: UserTurtlesFilters): Promise<number> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return 0;
        }
        return totalSizeOf(NftOwnershipModel, [
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'TRTL' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'turtle-props', on: '$assetId=turtle-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userTurtlesFilters(filters) }),
        ]);
    },

    getUsersTurtles: async (
        addressId: string,
        filters?: UserTurtlesFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.TurtleEntity[]> => {
        if (!addressId || !addressId.startsWith('3P')) {
            return [];
        }
        const { page = 1, size = 16 } = pagination ?? {};

        return NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'TRTL' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...join({ from: 'locked-nfts', on: '$assetId=locked-nfts.assetId', to: 'locks' }),
            ...joinSingle({ from: 'turtle-props', on: '$assetId=turtle-props.assetId', to: 'props' }),
            ...when(exists(filters), { $match: userTurtlesFilters(filters) }),
            ...joinTurtleConnections({ assetIdField: '$assetId' }),
            // ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenotype', path: 'props', propField: 'genotype' }),
            // ...countTurtlesWithSameProp({
            //     to: 'turtlesWithSameGenesTemplate',
            //     path: 'props',
            //     propField: 'genesTemplate',
            // }),
            projectTurtle(),
            ...order(sort),
            ...paginate({ page, size }),
        ]).exec();
    },

    getTurtlesOnSaleTotalSize: async (filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'TRTL' } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
        ]);
    },

    getTurtlesOnSale: async (filters?: {}, sort?: Sort, pagination?: Pagination): Promise<Internal.TurtleEntity[]> => {
        const { page, size } = pagination ?? {};

        return LockedNftsModel.aggregate([
            { $match: { dApp: AUCTION_DAPP_ADDRESS } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'TRTL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinActiveAuction({ assetIdField: '$assetId', to: 'auction' }),
            ...joinSingle({ from: 'turtle-props', on: '$assetId=turtle-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
            ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countTurtlesWithSameProp({
                to: 'turtlesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinTurtleConnections({ assetIdField: '$assetId' }),
            ...join({ from: 'bids', on: '$auction.auctionId=bids.auctionId', to: 'auction.bids' }),
            ...order(sort),
            ...paginate({ page, size }),
            projectTurtle(),
        ]).exec();
    },

    getLockedOnDappTurtles: async (dApp: string) => {
        return LockedNftsModel.find({ dApp }).exec();
    },

    getTurtlesProps: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
        includeExtinct?: boolean;
    }): Promise<Internal.TurtleProps[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await turtlesRepository.getLockedOnDappTurtles(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return TurtlePropsModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { assetId: { $in: assetIdsFilter as any } } }),
            ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenotype', propField: 'genotype' }),
            ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenesTemplate', propField: 'genesTemplate' }),
        ]);
    },

    getLockedTurtlesTotalSize: async (toDApps: string[], filters?: {}): Promise<number> => {
        return totalSizeOf(LockedNftsModel, [
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'TRTL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'turtle-props', on: '$nft.assetId=turtle-props.assetId', to: 'props' }),
            { $match: { 'props.excluded': { $ne: true as any } } },
        ]);
    },

    getLockedTurtles: async (
        toDApps: string[],
        filters?: {},
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.TurtleEntity[]> => {
        return LockedNftsModel.aggregate([
            { $match: { dApp: { $in: toDApps as any } } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            rebaseNftWithLocks(),
            { $match: { type: 'TRTL' } },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            { $match: { 'ownership.owner': { $ne: '' } } },
            ...joinSingle({ from: 'turtle-props', on: '$assetId=turtle-props.assetId', to: 'props' }),
            ...countTurtlesWithSameProp({ to: 'turtlesWithSameGenotype', path: 'props', propField: 'genotype' }),
            ...countTurtlesWithSameProp({
                to: 'turtlesWithSameGenesTemplate',
                path: 'props',
                propField: 'genesTemplate',
            }),
            ...joinTurtleConnections({ assetIdField: '$assetId' }),
            projectTurtle(),
            ...order(sort),
            ...paginate(pagination),
        ]).exec();
    },

    getTurtlesConnections: async (filters: {
        assetIds?: string[];
        lockedOn?: string;
    }): Promise<Internal.ConnectionEntity[]> => {
        const { assetIds = [], lockedOn } = filters;
        const assetIdsFilter = lockedOn
            ? assetIds.concat((await turtlesRepository.getLockedOnDappTurtles(lockedOn)).map(({ assetId }) => assetId))
            : assetIds;

        return TurtleConnectionModel.aggregate([
            ...when(assetIdsFilter.length > 0, { $match: { turtleId: { $in: assetIdsFilter as any } } }),
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ]);
    },
};

export default turtlesRepository;
