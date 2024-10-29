import CommonProductionService from '$shared/services/production';

import breedingService from '../breeding';
import canineBreedingService from '../canines-breeding';
import caninesIncubatorService from '../canines-incubator';
import farmingService from '../farming';
import felineBreedingService from '../feline-breeding';
import felinesIncubatorService from '../felines-incubator';
import helperService from '../helper';
import incubatorService from '../incubator';
import mutantsBreedingService from '../mutants-breeding';
import breedingTurtlesService from '../turtles-breeding';
import farmingTurtlesService from '../turtles-farming';
import incubatorTurtlesService from '../turtles-incubator';
import veggFarmingService from '../vegg-farming';

class FrontendProductionService extends CommonProductionService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    incubatorService = incubatorService;

    breedingTurtlesService = breedingTurtlesService;

    farmingTurtlesService = farmingTurtlesService;

    incubatorTurtlesService = incubatorTurtlesService;

    breedingMutantsService = mutantsBreedingService;

    // CANINE
    breedingCaninesService = canineBreedingService;

    incubatorCaninesService = caninesIncubatorService;

    // FELINE
    breedingFelineService = felineBreedingService;

    incubatorFelinesService = felinesIncubatorService;

    // VEGG
    protected veggFarmingService = veggFarmingService;
}

export default FrontendProductionService;
