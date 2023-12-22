import { shakeItModel } from '../../../cache-common/models';
import type { IShakeIt } from '../../../cache-common/types';

const shakeItRepository = {
    saveShakeIt: ({ assetId, issueHeight, assetType, timestamp, transactionId }: Partial<IShakeIt>) => {
        return shakeItModel
            .updateOne(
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
            )
            .exec();
    },
};

export default shakeItRepository;
