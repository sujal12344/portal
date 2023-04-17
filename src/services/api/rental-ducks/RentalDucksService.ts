import CommonRentalDucksService from '$shared/services/rental-ducks';

import helperService from '../helper';

class FrontendRentalDucksService extends CommonRentalDucksService {
    helperService = helperService;
}

export default FrontendRentalDucksService;
