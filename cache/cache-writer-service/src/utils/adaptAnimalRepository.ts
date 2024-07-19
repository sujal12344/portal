import { configService } from '../../../cache-common/ConfigService';
import caninesRepository from '../repositories/canine';
import felinesRepository from '../repositories/feline';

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
