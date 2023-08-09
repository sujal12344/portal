import CommonProductionService from '$shared/services/production';

import helperService from '../helper';
import breedingService from '../breeding';
import farmingService from '../farming';
import incubatorService from '../incubator';
import breedingTurtlesService from '../turtles-breeding';
import farmingTurtlesService from '../turtles-farming';
import incubatorTurtlesService from '../turtles-incubator';

class FrontendProductionService extends CommonProductionService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    incubatorService = incubatorService;

    breedingTurtlesService = breedingTurtlesService;

    farmingTurtlesService = farmingTurtlesService;

    incubatorTurtlesService = incubatorTurtlesService;
}

export default FrontendProductionService;
