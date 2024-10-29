import CommonProductionService from '$shared/services/production';

import breedingService from './BreedingService';
import helperService from './HelperService';
import incubatorService from './IncubatorService';

import farmingService from './FarmingService';
import mutantsBreedingService from './MutantsBreedingService';
import breedingTurtlesService from './TurtlesBreedingService';
import farmingTurtlesService from './TurtlesFarmingService';
import incubatorTurtlesService from './TurtlesIncubatorService';
import veggFarmingService from './VeggFarmingService';

import CaninesIncubatorService from './CaninesIncubatorService';
import FelinesIncubatorService from './FelinesIncubatorService';

import canineBreedingService from './CanineBreedingService';
import felineBreedingService from './FelineBreedingService';

class BackendProductionService extends CommonProductionService {
    protected helperService = helperService;

    protected breedingService = breedingService;

    protected farmingService = farmingService;

    protected incubatorService = incubatorService;

    protected breedingTurtlesService = breedingTurtlesService;

    protected incubatorFelinesService = FelinesIncubatorService;

    protected incubatorCaninesService = CaninesIncubatorService;

    protected breedingCaninesService = canineBreedingService;

    protected breedingFelineService = felineBreedingService;

    protected farmingTurtlesService = farmingTurtlesService;

    protected incubatorTurtlesService = incubatorTurtlesService;

    protected veggFarmingService = veggFarmingService;

    protected breedingMutantsService = mutantsBreedingService;
}

const productionService = new BackendProductionService();

export default productionService;
