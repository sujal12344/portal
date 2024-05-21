import CommonProductionService from '$shared/services/production';

import helperService from '../helper';
import breedingService from '../breeding';
import incubatorService from '../incubator';
import breedingTurtlesService from '../turtles-breeding';
import farmingTurtlesService from '../turtles-farming';
import incubatorTurtlesService from '../turtles-incubator';
import legacyFarmingService from '../legacyFarming';
import farmingService from '../farming';
import veggFarmingService from '../vegg-farming';

class FrontendProductionService extends CommonProductionService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    legacyFarmingService = legacyFarmingService;

    incubatorService = incubatorService;

    breedingTurtlesService = breedingTurtlesService;

    farmingTurtlesService = farmingTurtlesService;

    incubatorTurtlesService = incubatorTurtlesService;
    protected veggFarmingService = veggFarmingService;
}

export default FrontendProductionService;
