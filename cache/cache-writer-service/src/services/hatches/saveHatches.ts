import { IHatches } from '../../../../cache-common/types';
import hatchesRepository from '../../repositories/hatches';

const saveHatches = async ({ assetId, assetType, issueHeight, timestamp, transactionId }: Partial<IHatches>) => {
    if (!assetId) {
        return;
    }

    await hatchesRepository.saveHatches({
        assetId,
        assetType,
        issueHeight,
        timestamp,
        transactionId,
    });
};

export default saveHatches;
