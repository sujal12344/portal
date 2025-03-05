import type { AccumulatorOperator, AnyObject, PipelineStage } from 'mongoose';

import type { Pagination, Sort } from '../types';
import { convertPagination, convertSort } from './mongoose-helpers';

interface JoinParams<T extends string> {
    from: T;
    on: `$${string}=${T}.${string}`;
    to: string;
}

interface JoinWithParams {
    from: string;
    to: string;
    using: Record<string, string>;
    where: Exclude<PipelineStage, PipelineStage.Merge | PipelineStage.Out | PipelineStage.Search>[];
}

const LEFT_RIGHT_REGEXP = /\$(.*)=[a-z-_]*\.(.*)/;

export const unwrapRelation = (fieldName: string): PipelineStage.Unwind => ({
    $unwind: { path: `$${fieldName}`, preserveNullAndEmptyArrays: true },
});

export const join = <T extends string>({
    to,
    on,
    from,
}: JoinParams<T>): [PipelineStage.Lookup, PipelineStage.Unset] => {
    const [, localField, foreignField] = on.match(LEFT_RIGHT_REGEXP);

    return [{ $lookup: { from, localField, foreignField, as: to } }, { $unset: [`${to}._id`, `${to}.__v`] }];
};

export const joinWith = <T extends string>({
    from,
    to,
    using,
    where,
}: JoinWithParams): [PipelineStage.Lookup, PipelineStage.Unset] => {
    //    const varsObj = using.reduce((res, item) => ({ ...res, [item]: `${item}` }), {});

    return [{ $lookup: { from, as: to, let: using, pipeline: where } }, { $unset: [`${to}._id`, `${to}.__v`] }];
};

export const joinSingle = <T extends string>({
    to,
    on,
    from,
}: JoinParams<T>): [PipelineStage.Lookup, PipelineStage.Unset, PipelineStage.Unwind] => [
    ...join({ to, on, from }),
    unwrapRelation(to),
];

export const joinSingleWith = <T extends string>({
    to,
    from,
    where,
    using,
}: JoinWithParams): [PipelineStage.Lookup, PipelineStage.Unset, PipelineStage.Unwind] => [
    ...joinWith({ to, from, where, using }),
    unwrapRelation(to),
];

export const rebase = (rootField: string, addValues: object): PipelineStage => ({
    $replaceRoot: { newRoot: { $mergeObjects: [rootField, addValues] } },
});

export const groupBy = (
    byField: `$${string}`,
    accumulatorFields: Record<string, AccumulatorOperator> = {},
): PipelineStage => ({
    $group: { _id: byField, ...accumulatorFields },
});

export const when = (condition: boolean, stage: PipelineStage): PipelineStage[] => (condition ? [stage] : []);

export const contains = (props: AnyObject) => ({ $elemMatch: props });

export const order = (sort: Sort | undefined): PipelineStage[] => {
    if (!sort) {
        return [];
    }

    return [{ $sort: convertSort(sort) }];
};

export const paginate = (pagination: Pagination | undefined): PipelineStage[] => {
    if (!pagination) {
        return [];
    }
    const { skip, limit } = convertPagination(pagination);

    return [{ $skip: skip }, { $limit: limit }];
};

export const paginateNew = (pagination: Pagination | undefined): PipelineStage[] => {
    if (!pagination) {
        return [];
    }
    const { page, size } = pagination;

    return [
        {
            $facet: {
                metadata: [{ $count: 'totalCount' }],
                data: [{ $skip: (page - 1) * size }, { $limit: size }],
            },
        },
    ];
};

export const joinAuctionData = () => {
    return [
        ...join({ from: 'auctions', on: '$assetId=auctions.assetId', to: 'auction' }),
        { $unwind: { path: '$auction', preserveNullAndEmptyArrays: true } },

        {
            $lookup: {
                from: 'bids',
                localField: 'auction.auctionId',
                foreignField: 'auctionId',
                as: 'auction.bids',
            },
        },
        {
            $group: {
                _id: '$_id',
                doc: { $first: '$$ROOT' },
                auctions: { $push: '$auction' },
            },
        },

        {
            $addFields: {
                'doc.auction': {
                    $filter: {
                        input: '$auctions',
                        as: 'item',
                        cond: { $ne: ['$$item', null] },
                    },
                },
            },
        },
        { $replaceRoot: { newRoot: '$doc' } },
    ];
};

export const lookupAuction = () => {
    return [
        {
            $lookup: {
                from: 'auctions',
                localField: 'assetId',
                foreignField: 'assetId',
                as: 'auction',
            },
        },
        {
            $addFields: {
                auction: { $reverseArray: '$auction' },
            },
        },
        {
            $unset: ['auction._id', 'auction.__v'],
        },
        unwrapRelation('auction'),
    ];
};
