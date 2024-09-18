import { configService } from '../../../cache-common/ConfigService';
import caninesRepository from '../repositories/canine';
import ducksRepository from '../repositories/ducks';
import felinesRepository from '../repositories/feline';
import turtlesRepository from '../repositories/turtles';

const DUCKS_INCUBATOR_DAPP_ADDRESS = configService.getValue('INCUBATOR_DAPP_ADDRESS');
const DUCKS_BREEDER_DAPP_ADDRESS = configService.getValue('BREEDER_DAPP_ADDRESS');
const TURTLES_INCUBATOR_DAPP_ADDRESS = configService.getValue('TURTLES_INCUBATOR_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('CANINES_INCUBATOR_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_INCUBATOR_DAPP_ADDRESS = configService.getValue('FELINES_INCUBATOR_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

const responseAnimalRepository = (incubator: string, breeder: string, repository, animal: string) => {
    return {
        incubatorDappAddress: incubator,
        breederDappAddress: breeder,
        repository: repository,
        animal,
    };
};

const animalConfig = {
    DUCK: {
        incubatorDappAddress: DUCKS_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: DUCKS_BREEDER_DAPP_ADDRESS,
        repository: ducksRepository,
    },
    TRTL: {
        incubatorDappAddress: TURTLES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: TURTLES_BREEDER_DAPP_ADDRESS,
        repository: turtlesRepository,
    },
    CANI: {
        incubatorDappAddress: CANINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: CANINES_BREEDER_DAPP_ADDRESS,
        repository: caninesRepository,
    },
    FELI: {
        incubatorDappAddress: FELINES_INCUBATOR_DAPP_ADDRESS,
        breederDappAddress: FELINES_BREEDER_DAPP_ADDRESS,
        repository: felinesRepository,
    },
};

export const adaptAnimalRepository = (animalType: string) => {
    const animalTypeUpper = animalType.toUpperCase();

    for (const key in animalConfig) {
        if (animalTypeUpper.includes(key)) {
            const { incubatorDappAddress, breederDappAddress, repository } = animalConfig[key];
            return responseAnimalRepository(incubatorDappAddress, breederDappAddress, repository, key);
        }
    }

    throw new Error(`Unknown animal type: ${animalType}`);
};
