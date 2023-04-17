import { RentalDucks } from '../../../../cache-common/models';
import rentalDucksRepository from '../../repositories/rental-ducks';

const unlockFromRent = async ({ duckId }: Partial<RentalDucks>) => {
    if (!duckId) {
        return;
    }

    await rentalDucksRepository.unlockFromRent({ duckId });
};

export default unlockFromRent;
