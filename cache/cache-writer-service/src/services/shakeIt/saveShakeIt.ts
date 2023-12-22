import { IShakeIt } from '../../../../cache-common/types';
import shakeItRepository from '../../repositories/shakeIt';

const saveShakeIt = async ({ assetId, assetType, issueHeight, timestamp, transactionId }: Partial<IShakeIt>) => {
    if (!assetId) {
        return;
    }
    await shakeItRepository.saveShakeIt({
        assetId,
        assetType,
        issueHeight,
        timestamp,
        transactionId,
    });
};

export default saveShakeIt;
