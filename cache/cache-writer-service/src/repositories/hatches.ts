import { HatchesModel } from '../../../cache-common/models';
import type { IHatches } from '../../../cache-common/types';

const hatchesRepository = {
    saveHatches: ({ assetId, issueHeight, assetType, timestamp, transactionId }: Partial<IHatches>) => {
        return HatchesModel.updateOne(
            { transactionId },
            {
                $set: {
                    assetId,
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

export default hatchesRepository;
