import { AnimalType } from '$shared/types/animals';

import breedingService from '$/services/api/breeding';
import caninesService from '$/services/api/canines';
import caninesBreedingService from '$/services/api/canines-breeding/instance';
import caninesFarmingService from '$/services/api/canines-farming/instance';
import caninesIncubatorService from '$/services/api/canines-incubator';
import ducksService from '$/services/api/ducks';
import farmingService from '$/services/api/farming';
import felineBreedingService from '$/services/api/feline-breeding';
import felinesService from '$/services/api/felines';
import felinesFarmingService from '$/services/api/felines-farming/instance';
import felinesIncubatorService from '$/services/api/felines-incubator';
import incubatorService from '$/services/api/incubator';
import mutantsService from '$/services/api/mutants';
import mutantsBreedingService from '$/services/api/mutants-breeding';
import mutantsFarmingService from '$/services/api/mutants-farming';
import rebirthService from '$/services/api/rebirth';
import rebirthCanineService from '$/services/api/rebirth-canine';
import rebirthFelineService from '$/services/api/rebirth-feline';
import rebirthTurtleService from '$/services/api/rebirth-turtle';
import turtlesService from '$/services/api/turtles';
import turtlesBreedingService from '$/services/api/turtles-breeding';
import turtlesFarmingService from '$/services/api/turtles-farming';
import turtlesIncubatorService from '$/services/api/turtles-incubator';
import eaglesService from '$/services/api/eagles';
import eaglesBreedingService from '$/services/api/eagles-breeding/instance';
import eaglesFarmingService from '$/services/api/eagles-farming/instance';
import eaglesIncubatorService from '$/services/api/eagles-incubator';
import bullsBreedingService from '$/services/api/bulls-breeding/instance';
import bullsFarmingService from '$/services/api/bulls-farming/instance';
import bullsIncubatorService from '$/services/api/bulls-incubator';

// interface ServicesProps {
//     animal: FrontendDucksService | FrontendTurtleService | FrontendCaninesService | FrontendFelinesService,
//     animalIncubator: CommonAnimalsIncubatorService,
//     animalBreeding: CommonAnimalsBreedingService,
//     animalFarming: CommonFarmingService | CommonTurtlesFarmingService | CommonAnimalsFarmingService,
//     animalRebirth: FrontendRebirthService | FrontendRebirthTurtleService | FrontendRebirthCanineService | FrontendRebirthFelineService,
// }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const useAnimalServiceByType = (animal: AnimalType): any => {
    switch (animal) {
        case AnimalType.DUCKS:
            return {
                animal: ducksService,
                animalIncubator: incubatorService,
                animalBreeding: breedingService,
                animalFarming: farmingService,
                animalRebirth: rebirthService,
            };
        case AnimalType.TURTLES:
            return {
                animal: turtlesService,
                animalIncubator: turtlesIncubatorService,
                animalBreeding: turtlesBreedingService,
                animalFarming: turtlesFarmingService,
                animalRebirth: rebirthTurtleService,
            };
        case AnimalType.CANINES:
            return {
                animal: caninesService,
                animalIncubator: caninesIncubatorService,
                animalBreeding: caninesBreedingService,
                animalFarming: caninesFarmingService,
                animalRebirth: rebirthCanineService,
            };
        case AnimalType.FELINES:
            return {
                animal: felinesService,
                animalIncubator: felinesIncubatorService,
                animalBreeding: felineBreedingService,
                animalFarming: felinesFarmingService,
                animalRebirth: rebirthFelineService,
            };
        case AnimalType.MUTANTS:
            return {
                animal: mutantsService,
                animalBreeding: mutantsBreedingService,
                animalFarming: mutantsFarmingService,
            };
        case AnimalType.EAGLES:
            return {
                animal: eaglesService,
                animalIncubator: eaglesIncubatorService,
                animalBreeding: eaglesBreedingService,
                animalFarming: eaglesFarmingService,
            };
        case AnimalType.BULLS:
            return {
                animalIncubator: bullsIncubatorService,
                animalBreeding: bullsBreedingService,
                animalFarming: bullsFarmingService,
            };
    }
};

export default useAnimalServiceByType;
