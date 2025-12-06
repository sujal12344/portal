import axios from 'axios';
import { StateData } from 'waves-grpc-services-client';
import { configService } from '../../../../../cache-common/ConfigService';
import bullsRepository from '../../../repositories/bulls';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import mutantsRepository from '../../../repositories/mutants';
import turtlesRepository from '../../../repositories/turtles';
import { AnimalsRepository } from '../../../types';
import eaglesRepository from '../../../repositories/eagles';

const DUCKS_FARMING_DAPP_ADDRESS = configService.getValue('DUCK_FARMING_DAPP_ADDRESS');
const VEGG_FARMING_DAPP_ADDRESS = configService.getValue('VEGG_FARMING_DAPP_ADDRESS');
const CANINES_FARMING_DAPP_ADDRESS = configService.getValue('CANINES_FARMING_DAPP_ADDRESS');
const FELINES_FARMING_DAPP_ADDRESS = configService.getValue('FELINES_FARMING_DAPP_ADDRESS');
const MUTANTS_FARMING_DAPP_ADDRESS = configService.getValue('MUTANT_FARMING_DAPP_ADDRESS');
const EAGLES_FARMING_DAPP_ADDRESS = configService.getValue('EAGLES_FARMING_DAPP_ADDRESS');
const BULLS_FARMING_DAPP_ADDRESS = configService.getValue('BULLS_FARMING_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

async function fetchFarmingPowerData(farmingDapp: string) {
    try {
        const url = `${NODE_URL}/addresses/data/${farmingDapp}?matches=.%2A(_farmingPower).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from _farmingPower`, error);
        throw error;
    }
}

async function proccessFarmingPower(
    animal: { assetId: string },
    farmingPowerData: StateData[],
    repository,
    isVegg = false,
) {
    const nft = farmingPowerData.find((item) => item.key.includes(animal.assetId));

    try {
        if (nft) {
            if (isVegg) {
                repository.addVeggFarmingPower(animal.assetId, nft.value);
            } else {
                repository.addFarmingPower(animal.assetId, nft.value);
            }
        }
    } catch (err) {
        console.error(err);
    }
}

const farmingPowerProcessor = async (
    repository: Exclude<AnimalsRepository, typeof turtlesRepository>,
    dapp: string,
) => {
    console.log('Starting sync farming power processor');

    try {
        const [animals, farmingPowerData] = await Promise.all([
            repository.getAllLocked(dapp),
            fetchFarmingPowerData(dapp),
        ]);

        await Promise.all(
            animals.map((animal) =>
                proccessFarmingPower(animal, farmingPowerData, repository, dapp === VEGG_FARMING_DAPP_ADDRESS),
            ),
        );
    } catch (error) {
        console.log('ERROR farmingPower updated', error);
    }
};

const farmingPowerProcessors = async () => {
    console.log('=== Farming Power Processor ===');
    try {
        await Promise.all([
            farmingPowerProcessor(ducksRepository, DUCKS_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(ducksRepository, VEGG_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(mutantsRepository, MUTANTS_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(caninesRepository, CANINES_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(felinesRepository, FELINES_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(eaglesRepository, EAGLES_FARMING_DAPP_ADDRESS),
            farmingPowerProcessor(bullsRepository, BULLS_FARMING_DAPP_ADDRESS),
        ]);
        console.log('=== All species Farming Power ===');
    } catch (error) {
        console.error('ERROR updating all species Farming Power', error);
    }
};

export default farmingPowerProcessors;
