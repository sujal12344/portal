import { NftsModel } from '../../../cache-common/models';
import { AnimalPrefixes } from '../../../cache-common/types';
import ducksRepository from '../repository/ducks-repository';
import { External, Paged } from '../types';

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
