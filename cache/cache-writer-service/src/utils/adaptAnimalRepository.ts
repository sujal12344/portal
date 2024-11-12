import { configService } from '../../../cache-common/ConfigService';
import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import felinesRepository from '../repositories/feline';
import mutantsRepository from '../repositories/mutants';
import turtlesRepository from '../repositories/turtles';
import CaninesAchievementsProcessor from '../services/achievements/CaninesAchievementsProcessor';
import DucksAchievementsProcessor from '../services/achievements/DucksAchievementsProcessor';
import FelinesAchievementsProcessor from '../services/achievements/FelinesAchievementsProcessor';
import MutantsAchievementsProcessor from '../services/achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from '../services/achievements/TurtleAchievementsProcessor';
import { AnimalsRepository } from '../types';

const DUCKS_INCUBATOR_DAPP_ADDRESS = configService.getValue('INCUBATOR_DAPP_ADDRESS');
const DUCKS_BREEDER_DAPP_ADDRESS = configService.getValue('BREEDER_DAPP_ADDRESS');
const TURTLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const MUTANT_BREEDER_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDER_DAPP_ADDRESS');
const MUTANT_INCUBATOR_DAPP_ADDRESS = configService.getValue('MUTANT_INCUBATOR_DAPP_ADDRESS');

const responseAnimalRepository = (
    incubator: string,
    breeder: string,
    repository: AnimalsRepository,
    animal: string,
    achievementsProcessor:
        | DucksAchievementsProcessor
        | TurtlesAchievementsProcessor
        | MutantsAchievementsProcessor
        | CaninesAchievementsProcessor
        | FelinesAchievementsProcessor,
) => {
    return {
        incubatorDappAddress: incubator,
        breederDappAddress: breeder,
        repository: repository,
        animal,
        achievementsProcessor,
    };
};

const animalConfig = {
    DUCK: {
        incubatorDappAddress: DUCKS_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: DUCKS_BREEDER_DAPP_ADDRESS,
        repository: ducksRepository,
        achievementsProcessor: DucksAchievementsProcessor.getInstance(),
    },
    TRTL: {
        incubatorDappAddress: TURTLES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: TURTLES_BREEDER_DAPP_ADDRESS,
        repository: turtlesRepository,
        achievementsProcessor: TurtlesAchievementsProcessor.getInstance(),
    },
    CANI: {
        incubatorDappAddress: CANINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: CANINES_BREEDER_DAPP_ADDRESS,
        repository: caninesRepository,
        achievementsProcessor: CaninesAchievementsProcessor.getInstance(),
    },
    FELI: {
        incubatorDappAddress: FELINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: FELINES_BREEDER_DAPP_ADDRESS,
        repository: felinesRepository,
        achievementsProcessor: FelinesAchievementsProcessor.getInstance(),
    },
    MTNT: {
        incubatorDappAddress: MUTANT_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: MUTANT_BREEDER_DAPP_ADDRESS,
        repository: mutantsRepository,
        achievementsProcessor: MutantsAchievementsProcessor.getInstance(),
    },
};

export const adaptAnimalRepository = (animalType: string) => {
    const animalTypeUpper = animalType.toUpperCase();

    for (const key in animalConfig) {
        if (animalTypeUpper.includes(key)) {
            const { incubatorDappAddress, breederDappAddress, repository, achievementsProcessor } = animalConfig[key];
            return responseAnimalRepository(
                incubatorDappAddress,
                breederDappAddress,
                repository,
                key,
                achievementsProcessor,
            );
        }
    }

    throw new Error(`Unknown animal type: ${animalType}`);
};
