import { BreedingsModel } from '../../../cache-common/models';
import type { IBreeding } from '../../../cache-common/types';

const breedingRepository = {
    saveBreeding: ({ asset1Id, asset2Id, issueHeight, assetType, timestamp, transactionId }: Partial<IBreeding>) => {
        return BreedingsModel.updateOne(
            { transactionId },
            {
                $set: {
                    asset1Id,
                    asset2Id,
                    issueHeight,
                    timestamp,
                    assetType,
                    transactionId,
                },
            },
            { upsert: true },
        ).exec();
    },
};

export default breedingRepository;
