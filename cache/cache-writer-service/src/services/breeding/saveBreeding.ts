import { IBreeding } from '../../../../cache-common/types';
import breedingsRepository from '../../repositories/breedings';

const saveBreeding = async ({
    asset1Id,
    asset2Id,
    assetType,
    issueHeight,
    timestamp,
    transactionId,
}: Partial<IBreeding>) => {
    if (!asset1Id || !asset2Id) {
        return;
    }

    await breedingsRepository
        .saveBreeding({
            asset1Id,
            asset2Id,
            assetType,
            issueHeight,
            timestamp,
            transactionId,
        })
        .catch((error) => {
            console.log(error);
        });
};

export default saveBreeding;
