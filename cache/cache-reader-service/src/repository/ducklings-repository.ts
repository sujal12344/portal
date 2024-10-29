import type { PipelineStage } from 'mongoose';

import { DucklingPropsModel, NftOwnershipModel, NftsModel } from '../../../cache-common/models';

import { totalSizeOf } from '../domain/api';
import type { DucklingsFilters, Internal, Pagination, Sort } from '../types';
import { joinSingle, order, paginate, paginateNew, rebase, when } from '../utils/aggregate-helpers';
import { isAddress } from '../utils/guards';

const projectDuckling = (): PipelineStage => ({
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
        grownByTx: '$props.grownByTx',
        generation: '$props.generation',
        fedSpice: '$props.fedSpice',
        feedNeeded: '$props.feedNeeded',
        blacklisted: '$props.blacklisted',
        startPercentage: '$props.startPercentage',
        issuedByFeedCall: '$props.issuedByFeedCall',
    },
});

const notGrown = (): PipelineStage => ({
    $match: { 'props.grownByTx': null },
});

const ducklingsRepository = {
    getDucklings: async (
        assetIdsOrTxsIds: string[],
        filters?: DucklingsFilters,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DucklingEntityProperPagination[]> => {
        if (assetIdsOrTxsIds.length === 0) {
            return [];
        }

        return NftsModel.aggregate([
            {
                $match: {
                    $or: [
                        { assetId: { $in: assetIdsOrTxsIds as any } },
                        { originTransactionId: { $in: assetIdsOrTxsIds as any } },
                    ],
                    type: 'DUCKLING',
                },
            },
            ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
            ...joinSingle({ from: 'ducklings-props', on: '$assetId=ducklings-props.assetId', to: 'props' }),
            ...when(!filters.includeGrown, notGrown()),
            ...order(sort),
            ...paginateNew(pagination),
            projectDuckling(),
        ]).exec();
    },

    getFaultyDucklings: async (): Promise<Internal.FaultyDucklingEntity[]> => {
        return NftsModel.aggregate([
            {
                $match: {
                    type: 'DUCKLING',
                },
            },
            {
                $group: {
                    _id: '$originTransactionId',
                    ducklings: {
                        $addToSet: '$assetId',
                    },
                },
            },
            {
                $match: {
                    $expr: { $gte: [{ $size: '$ducklings' }, 2] },
                },
            },
        ]).exec();
    },

    getUsersDucklingsTotalSize: async (addressId: string): Promise<number> => {
        return totalSizeOf(NftOwnershipModel, [
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCKLING' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...joinSingle({ from: 'ducklings-props', on: '$assetId=ducklings-props.assetId', to: 'props' }),
            notGrown(),
        ]);
    },

    //TODO CONVERT THIS STILL BUT FOR SOME REASON DATA IS 0 WHEN USING PAGINATENEW
    getUsersDucklings: async (
        addressId: string,
        sort?: Sort,
        pagination?: Pagination,
    ): Promise<Internal.DucklingEntity[]> => {
        if (!addressId || !isAddress(addressId)) {
            return [];
        }

        return NftOwnershipModel.aggregate([
            { $match: { owner: addressId } },
            ...joinSingle({ from: 'nfts', on: '$assetId=nfts.assetId', to: 'nft' }),
            { $match: { 'nft.type': 'DUCKLING' } },
            rebase('$nft', { ownership: { owner: '$owner' } }),
            ...joinSingle({ from: 'ducklings-props', on: '$assetId=ducklings-props.assetId', to: 'props' }),
            notGrown(),
            ...order(sort),
            ...paginate(pagination),
            projectDuckling(),
        ]).exec();
    },

    getDucklingsProps: async (
        assetIds: string[],
        sort?: Sort,
    ): Promise<
        Array<{
            assetId: string;
            level: number;
            grownByTx: string;
            generation: string;
            fedSpice: number;
            feedNeeded: number;
            blacklisted: boolean;
            startPercentage: number;
            issuedByFeedCall: boolean;
        }>
    > => {
        return DucklingPropsModel.aggregate([
            ...when(assetIds.length > 0, { $match: { assetId: { $in: assetIds as any } } }),
            {
                $project: {
                    assetId: 1,
                    level: 1,
                    grownByTx: 1,
                    generation: 1,
                    fedSpice: 1,
                    feedNeeded: 1,
                    blacklisted: 1,
                    startPercentage: 1,
                    issuedByFeedCall: 1,
                },
            },
            ...order(sort),
        ]).exec();
    },
};

export default ducklingsRepository;
