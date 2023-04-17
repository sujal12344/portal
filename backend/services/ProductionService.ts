import CommonProductionService from '$shared/services/production';

import helperService from './HelperService';
import breedingService from './BreedingService';
import farmingService from './FarmingService';
import incubatorService from './IncubatorService';

class BackendProductionService extends CommonProductionService {
    protected helperService = helperService;

    protected breedingService = breedingService;

    protected farmingService = farmingService;

    protected incubatorService = incubatorService;
}

const productionService = new BackendProductionService();

export default productionService;
