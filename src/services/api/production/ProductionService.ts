import CommonProductionService from '$shared/services/production';

import helperService from '../helper';
import breedingService from '../breeding';
import farmingService from '../farming';
import incubatorService from '../incubator';

class FrontendProductionService extends CommonProductionService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    incubatorService = incubatorService;
}

export default FrontendProductionService;
