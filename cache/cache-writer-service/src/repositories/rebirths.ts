import { RebirthsModel } from '../../../cache-common/models';
import type { IRebirths } from '../../../cache-common/types';

const rebirthsRepository = {
    saveRebirths: ({ assetId, issueHeight, assetType, timestamp, transactionId }: Partial<IRebirths>) => {
        return RebirthsModel.updateOne(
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

export default rebirthsRepository;
