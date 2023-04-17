import CommonRentalDucksService from '$shared/services/rental-ducks';

import helperService from './HelperService';

class RentalDucksService extends CommonRentalDucksService {
    protected helperService = helperService;
}

const rentalDucksService = new RentalDucksService();

export default rentalDucksService;
