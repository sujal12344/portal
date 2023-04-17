import { RentalDucks } from '../../../../cache-common/models';
import rentalDucksRepository from '../../repositories/rental-ducks';

const sendDuckBack = async ({ duckId }: Partial<RentalDucks>) => {
    if (!duckId) {
        return;
    }

    await rentalDucksRepository.sendDuckBack({ duckId });
};

export default sendDuckBack;
