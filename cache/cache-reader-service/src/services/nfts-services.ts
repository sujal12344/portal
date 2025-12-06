import { NftsModel } from '../../../cache-common/models';
import { AnimalPrefixes, AnimalTypeByPrefix } from '../../../cache-common/types';
import ducksRepository from '../repository/ducks-repository';
import { projectDuck } from '../repository/ducks-repository/utils';
import { External, Paged } from '../types';
import { joinSingle } from '../utils/aggregate-helpers';
import { joinAnimalConnections } from '../utils/joinAnimalConnections';

export const getFarmStats = async (): Promise<Paged<External.FarmStats>> => {
    const farmsStats = await ducksRepository.getFarmStats();
    const result: Paged<External.FarmStats> = {
        data: farmsStats,
        pagination: {
            totalSize: farmsStats.length,
            pageSize: farmsStats.length,
            page: 1,
        },
    };
    return result;
};

export const getUsersHasAnimalType = async (userAddress: string): Promise<External.HasAnimal> => {
    const hasType = await NftsModel.aggregate([
        {
            $lookup: {
                from: 'nft-ownerships',
                localField: 'assetId',
                foreignField: 'assetId',
                as: 'ownerships',
            },
        },
        {
            $match: {
                'ownerships.owner': userAddress,
            },
        },
        {
            $group: {
                _id: '$type',
                firstMatch: { $first: '$$ROOT' },
            },
        },
        {
            $project: {
                _id: 0,
                type: '$_id',
                found: { $literal: true },
            },
        },
    ]).then((data) => {
        const types = [...Object.values(AnimalPrefixes), 'DUCKLING'];
        const fullNames: Record<keyof typeof AnimalPrefixes | 'DUCKLING', string> = {
            DUCK: 'ducks',
            TRTL: 'turtles',
            CANI: 'canines',
            FELI: 'felines',
            MTNT: 'mutants',
            EAGL: 'eagles',
            BULL: 'bulls',
            DUCKLING: 'ducklings',
        };

        const result = types.reduce(
            (acc, type) => {
                const fullName = fullNames[type as keyof typeof AnimalPrefixes];
                acc[fullName] = false;
                return acc;
            },
            {} as Record<string, boolean>,
        );

        data.filter((item) => types.includes(item.type)).forEach(({ type }: { type: keyof typeof AnimalPrefixes }) => {
            const fullName = fullNames[type];
            result[fullName] = true;
        });

        return result;
    });

    return hasType as External.HasAnimal;
};

export const getAllJackpots = async () => {
    const nameRegexMatch = { name: { $regex: '-JU$' } };
    const pipelines = Object.entries(AnimalTypeByPrefix).map(([prefix, type]) => ({
        pipeline: [
            { $match: { ...nameRegexMatch, type: prefix } },
            ...joinSingle({
                from: `${type.toLowerCase()}-props`,
                on: `$assetId=${type.toLowerCase()}-props.assetId`,
                to: 'props',
            }),
            { $match: { 'props.excluded': false } },
            ...joinAnimalConnections({ assetIdField: '$assetId', connectionType: type }),
        ],
    }));

    const initialPipeline = [{ $match: { type: '__INVALID__' } }];

    const unionStages = pipelines.map(({ pipeline }) => ({
        $unionWith: {
            coll: 'nfts',
            pipeline,
        },
    })) as any;

    return NftsModel.aggregate([
        ...initialPipeline,
        ...unionStages,
        ...joinSingle({ from: 'nft-ownerships', on: '$assetId=nft-ownerships.assetId', to: 'ownership' }),
        projectDuck(), // doesn't matter what project is used.
    ]).exec();
};
