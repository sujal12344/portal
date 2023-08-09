import CommonProductionService from '$shared/services/production';

import helperService from './HelperService';
import breedingService from './BreedingService';
import farmingService from './FarmingService';
import incubatorService from './IncubatorService';

import breedingTurtlesService from './TurtlesBreedingService';
import farmingTurtlesService from './TurtlesFarmingService';
import incubatorTurtlesService from './TurtlesIncubatorService';

class BackendProductionService extends CommonProductionService {
    protected helperService = helperService;

    protected breedingService = breedingService;

    protected farmingService = farmingService;

    protected incubatorService = incubatorService;

    protected breedingTurtlesService = breedingTurtlesService;

    protected farmingTurtlesService = farmingTurtlesService;

    protected incubatorTurtlesService = incubatorTurtlesService;
}

const productionService = new BackendProductionService();

export default productionService;
