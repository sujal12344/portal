import CommonProductionService from '$shared/services/production';

import helperService from './HelperService';
import breedingService from './BreedingService';
import legacyFarmingService from './LegacyFarmingService';
import incubatorService from './IncubatorService';

import breedingTurtlesService from './TurtlesBreedingService';
import farmingTurtlesService from './TurtlesFarmingService';
import incubatorTurtlesService from './TurtlesIncubatorService';
import farmingService from './FarmingService';
import veggFarmingService from './VeggFarmingService';

import FelinesIncubatorService from './FelinesIncubatorService';
import CaninesIncubatorService from './CaninesIncubatorService';

import canineBreedingService from './CanineBreedingService';
import felineBreedingService from './FelineBreedingService';

class BackendProductionService extends CommonProductionService {
    protected helperService = helperService;

    protected breedingService = breedingService;

    protected legacyFarmingService = legacyFarmingService;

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
}

const productionService = new BackendProductionService();

export default productionService;
