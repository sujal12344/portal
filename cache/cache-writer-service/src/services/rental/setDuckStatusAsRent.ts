import { RentalDucks } from '../../../../cache-common/models';
import rentalDucksRepository from '../../repositories/rental-ducks';

const setDuckStatusAsRent = async ({ duckId, rentedBy, rentedAt, deposit }: Partial<RentalDucks>) => {
    if (!duckId) {
        return;
    }

    await rentalDucksRepository.setDuckStatusAsRent({ duckId, rentedBy, rentedAt, deposit });
};

export default setDuckStatusAsRent;
