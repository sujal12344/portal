import { Booster } from '../../../../cache-common/models';
import boostersRepository from '../../repositories/boosters';

const saveBoosters = async ({
    assetId,
    createdAt,
    issueHeight,
    owner,
    name,
    originTransactionId,
}: Partial<Booster>) => {
    if (!assetId) {
        return;
    }

    await boostersRepository.saveBooster({
        assetId,
        createdAt,
        issueHeight,
        owner,
        name,
        originTransactionId,
    });
};

export default saveBoosters;
