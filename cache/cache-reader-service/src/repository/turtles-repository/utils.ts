import type { Expression, PipelineStage } from 'mongoose';

import type { UserAnimalsFilters } from '../../types';
import { joinSingle, joinSingleWith, joinWith, rebase } from '../../utils/aggregate-helpers';

export const projectConnection = (): [PipelineStage.Project] => [
    { $project: { _id: 0, assetId: 1, animalId: 1, type: 1, item: '$item.name', connectedAt: 1, boostValue: 1 } },
];

export const joinTurtleConnections = ({
    assetIdField,
    to = 'connections',
}: {
    to?: string;
    assetIdField: `$${string}`;
}): PipelineStage[] => [
    ...joinWith({
        from: 'turtle-connections',
        to,
        using: { assetId: assetIdField },
        where: [
            {
                $match: {
                    $expr: { $eq: ['$animalId', '$$assetId'] },
                },
            },
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ],
    }),
];

export const projectTurtle = (): PipelineStage => ({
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
        genotype: '$props.genotype',
        generation: '$props.generation',
        color: '$props.color',
        canBreed: '$props.canBreed',
        offspring: '$props.offspring',
        parents: '$props.parents',
        issueNumber: '$props.issueNumber',
        achievements: '$props.achievements',
        excluded: '$props.excluded',
        animalWithSameGenotype: 1,
        animalWithSameGenesTemplate: 1,
        connections: 1,
        locks: 1,
        auction: 1,
        basePower: '$props.basePower',
    },
});

export const projectMarketTurtle = (): PipelineStage => ({
    $project: {
        _id: 0,
        assetId: 1,
        name: '$nft.name',
        owner: '$ownership.owner',
        genotype: '$props.genotype',
        generation: '$props.generation',
        color: '$props.color',
        canBreed: '$props.canBreed',
        offspring: '$props.offspring',
        parents: '$props.parents',
        issueNumber: '$props.issueNumber',
        achievements: '$props.achievements',
        basePower: '$props.basePower',
        animalWithSameGenotype: 1,
        animalWithSameGenesTemplate: 1,
        connections: 1,
        auction: {
            auctionId: '$auction.auctionId',
            currency: '$auction.currency',
            description: '$auction.description',
            instantPrice: '$auction.instantPrice',
            startPrice: '$auction.startPrice',
            startedAt: '$auction.startedAt',
            status: '$auction.status',
            bids: '$auction.bids',
        },
    },
});

export const userTurtlesFilters = (filters: UserAnimalsFilters): Expression | Record<string, Expression> => {
    const byLocks = { $or: [] };
    const byExistence = filters.includeExtinct
        ? {}
        : { $and: [{ 'props.excluded': { $ne: true as any } }, { owner: { $ne: '' } }] };

    if (filters.unlocked) {
        byLocks.$or.push({ locks: { $size: 0 } });
    }

    if (filters.on) {
        const on = Array.isArray(filters.on) ? filters.on : [filters.on];

        byLocks.$or.push(...on.map((dApp) => ({ locks: { $elemMatch: { dApp } } })));
    }

    if (byLocks.$or.length === 0) {
        byLocks.$or.push({});
    }

    const byCanBreed = filters.canBreed !== undefined ? { 'props.canBreed': filters.canBreed } : {};
    const byGeneration = filters.generation ? { 'props.generation': filters.generation } : {};

    return {
        $and: [byLocks, byExistence, byCanBreed, byGeneration],
    };
};

export const countTurtlesWithSameProp = ({
    to,
    propField,
    path,
}: {
    to: string;
    propField: string;
    path?: string;
}): PipelineStage[] => [
    ...joinWith({
        from: 'turtle-props',
        using: {
            prop: `$${path ? `${path}.${propField}` : propField}`,
        },
        where: [
            {
                $match: {
                    $expr: {
                        $and: [{ $eq: [`$${propField}`, '$$prop'] }, { $ne: ['$excluded', true as any] }],
                    },
                },
            },
        ],
        to,
    }),
    { $set: { [to]: { $size: `$${to}` } } },
];

export const rebaseNftWithLocks = (): PipelineStage => {
    return rebase('$nft', {
        locks: [
            {
                assetId: '$assetId',
                dApp: '$dApp',
                lockedTill: '$lockedTill',
                unlockedTill: '$unlockedTill',
            },
        ],
    });
};

export const joinActiveAuction = ({
    assetIdField,
    to = 'auction',
}: {
    to?: string;
    assetIdField: `$${string}`;
}): PipelineStage[] => [
    ...joinSingleWith({
        from: 'auctions',
        to,
        using: { assetId: assetIdField },
        where: [
            {
                $match: {
                    $expr: {
                        $and: [{ $eq: ['$assetId', '$$assetId'] }, { $eq: ['$status', 'open'] }],
                    },
                },
            },
        ],
    }),
];
