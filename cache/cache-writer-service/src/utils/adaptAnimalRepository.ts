import { configService } from '../../../cache-common/ConfigService';
import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import eaglesRepository from '../repositories/eagles';
import bullsRepository from '../repositories/bulls';
import felinesRepository from '../repositories/feline';
import mutantsRepository from '../repositories/mutants';
import turtlesRepository from '../repositories/turtles';
import CaninesAchievementsProcessor from '../services/achievements/CaninesAchievementsProcessor';
import DucksAchievementsProcessor from '../services/achievements/DucksAchievementsProcessor';
import FelinesAchievementsProcessor from '../services/achievements/FelinesAchievementsProcessor';
import MutantsAchievementsProcessor from '../services/achievements/MutantsAchievementsProcessor';
import TurtlesAchievementsProcessor from '../services/achievements/TurtleAchievementsProcessor';
import EaglesAchievementsProcessor from '../services/achievements/EaglesAchievementsProcessor';
import BullsAchievementsProcessor from '../services/achievements/BullsAchievementsProcessor';
import { AnimalsRepository } from '../types';
import { AnimalPrefixes } from '../../../cache-common/types';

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
const EAGLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('EAGLES_INCUBATOR_DAPP_ADDRESS');
const EAGLES_BREEDER_DAPP_ADDRESS = configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS');
const BULLS_INCUBATOR_DAPP_ADDRESS = configService.getValue('BULLS_INCUBATOR_DAPP_ADDRESS');
const BULLS_BREEDER_DAPP_ADDRESS = configService.getValue('BULLS_BREEDER_DAPP_ADDRESS');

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
        | FelinesAchievementsProcessor
        | EaglesAchievementsProcessor
        | BullsAchievementsProcessor,
) => {
    return {
        incubatorDappAddress: incubator,
        breederDappAddress: breeder,
        repository: repository,
        animal,
        achievementsProcessor,
    };
};
const animalConfig = [
    {
        type: AnimalPrefixes.DUCK,
        incubatorDappAddress: DUCKS_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: DUCKS_BREEDER_DAPP_ADDRESS,
        repository: ducksRepository,
        achievementsProcessor: DucksAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.TRTL,
        incubatorDappAddress: TURTLES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: TURTLES_BREEDER_DAPP_ADDRESS,
        repository: turtlesRepository,
        achievementsProcessor: TurtlesAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.CANI,
        incubatorDappAddress: CANINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: CANINES_BREEDER_DAPP_ADDRESS,
        repository: caninesRepository,
        achievementsProcessor: CaninesAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.FELI,
        incubatorDappAddress: FELINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: FELINES_BREEDER_DAPP_ADDRESS,
        repository: felinesRepository,
        achievementsProcessor: FelinesAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.MTNT,
        incubatorDappAddress: MUTANT_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: MUTANT_BREEDER_DAPP_ADDRESS,
        repository: mutantsRepository,
        achievementsProcessor: MutantsAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.EAGL,
        incubatorDappAddress: EAGLES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: EAGLES_BREEDER_DAPP_ADDRESS,
        repository: eaglesRepository,
        achievementsProcessor: EaglesAchievementsProcessor.getInstance(),
    },
    {
        type: AnimalPrefixes.BULL,
        incubatorDappAddress: BULLS_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: BULLS_BREEDER_DAPP_ADDRESS,
        repository: bullsRepository,
        achievementsProcessor: BullsAchievementsProcessor.getInstance(),
    },
];

export const adaptAnimalRepository = (animalPrefixes: AnimalPrefixes) => {
    for (const animal of animalConfig) {
        if (animalPrefixes === animal.type) {
            const { incubatorDappAddress, breederDappAddress, repository, achievementsProcessor } = animal;
            return responseAnimalRepository(
                incubatorDappAddress,
                breederDappAddress,
                repository,
                animalPrefixes,
                achievementsProcessor,
            );
        }
    }

    throw new Error(`Unknown animal type: ${animalPrefixes}`);
};
