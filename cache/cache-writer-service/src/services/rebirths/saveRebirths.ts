import { IRebirths } from '../../../../cache-common/types';
import rebirthsRepository from '../../repositories/rebirths';

const saveRebirths = async ({ assetId, assetType, issueHeight, timestamp, transactionId }: Partial<IRebirths>) => {
    if (!assetId) {
        return;
    }

    await rebirthsRepository.saveRebirths({
        assetId,
        assetType,
        issueHeight,
        timestamp,
        transactionId,
    });
};

export default saveRebirths;
