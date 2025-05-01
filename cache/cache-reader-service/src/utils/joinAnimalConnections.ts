import { PipelineStage } from 'mongoose';
import { projectConnection } from '../repository/canines-repository/utils';
import { joinWith, joinSingle } from './aggregate-helpers';
import { AnimalTypeByPrefix } from '../../../cache-common/types';

export const joinAnimalConnections = ({
    assetIdField,
    to = 'connections',
    connectionType,
}: {
    to?: string;
    assetIdField: `$${string}`;
    connectionType: AnimalTypeByPrefix;
}): PipelineStage[] => {
    const matchKey = connectionType === AnimalTypeByPrefix.DUCK ? '$duckId' : '$animalId';

    return [
        ...joinWith({
            from: `${connectionType.toLocaleLowerCase()}-connections`,
            to,
            using: { assetId: assetIdField },
            where: [
                {
                    $match: {
                        $expr: { $eq: [matchKey, '$$assetId'] },
                    },
                },
                ...joinSingle({ from: 'nfts', to: 'item', on: `$assetId=nfts.assetId` }),
                ...projectConnection(),
            ],
        }),
    ];
};
