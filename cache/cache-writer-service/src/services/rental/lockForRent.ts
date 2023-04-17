import { RentalDucks } from '../../../../cache-common/models';
import rentalDucksRepository from '../../repositories/rental-ducks';

const lockForRent = async ({
    duckId,
    issueHeight,
    lockDuration,
    lockedAt,
    putForRentTxId,
    owner,
    rewardRatio,
}: Partial<RentalDucks>) => {
    if (!duckId) {
        return;
    }

    await rentalDucksRepository.lockForRent({
        duckId,
        issueHeight,
        lockDuration,
        lockedAt,
        putForRentTxId,
        owner,
        rewardRatio,
    });
};

export default lockForRent;
