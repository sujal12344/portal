import type { Expression, PipelineStage } from 'mongoose';

import type { UserAnimalsFilters, UserDucksFilters } from '../../types';
import { joinSingle, joinSingleWith, joinWith, rebase } from '../../utils/aggregate-helpers';

export const projectConnection = (): [PipelineStage.Project] => [
    { $project: { _id: 0, assetId: 1, duckId: 1, type: 1, item: '$item.name', connectedAt: 1, boostValue: 1 } },
];

export const countDucksWithSameProp = ({
    to,
    propField,
    path,
}: {
    to: string;
    propField: string;
    path?: string;
}): PipelineStage[] => [
    ...joinWith({
        from: 'duck-props',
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

export const joinDuckConnections = ({
    assetIdField,
    to = 'connections',
}: {
    to?: string;
    assetIdField: `$${string}`;
}): PipelineStage[] => [
    ...joinWith({
        from: 'duck-connections',
        to,
        using: { assetId: assetIdField },
        where: [
            {
                $match: {
                    $expr: { $eq: ['$duckId', '$$assetId'] },
                },
            },
            ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
            ...projectConnection(),
        ],
    }),
];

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

export const projectDuck = (): PipelineStage => ({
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
        offspring: '$props.offspring',
        canBreed: '$props.canBreed',
        parents: '$props.parents',
        issueNumber: '$props.issueNumber',
        achievements: '$props.achievements',
        grownFrom: '$props.grownFrom',
        excluded: '$props.excluded',
        animalWithSameGenotype: 1,
        animalWithSameGenesTemplate: 1,
        connections: 1,
        locks: 1,
        auction: 1,
        basePower: '$props.basePower',
        veggBasePower: '$props.veggBasePower',
        farmingPower: '$props.farmingPower',
        veggFarmingPower: '$props.veggFarmingPower',
    },
});

export const projectMarketDuck = (): PipelineStage => ({
    $project: {
        _id: 0,
        assetId: 1,
        name: '$nft.name',
        owner: '$ownership.owner',
        genotype: '$props.genotype',
        generation: '$props.generation',
        color: '$props.color',
        offspring: '$props.offspring',
        canBreed: '$props.canBreed',
        parents: '$props.parents',
        issueNumber: '$props.issueNumber',
        achievements: '$props.achievements',
        basePower: '$props.basePower',
        farmingPower: '$props.farmingPower',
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

export const projectRentalDuck = (): PipelineStage => ({
    $project: {
        ...projectDuck()['$project'],
        rewardRatio: 1,
        lockDuration: 1,
        lockedAt: 1,
        dailyLimit: 1,
        eggProduction: 1,
        totalCapacity: 1,
        rarity: 1,
        huntPower: 1,
        status: 1,
        rentedAt: 1,
        rentedBy: 1,
    },
});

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

export const userDucksFilters = (
    filters: UserAnimalsFilters & { rentedByMe?: boolean },
): Expression | Record<string, Expression> => {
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
