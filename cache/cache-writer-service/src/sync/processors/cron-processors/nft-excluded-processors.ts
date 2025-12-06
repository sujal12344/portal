import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import bullsRepository from '../../../repositories/bulls';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import turtlesRepository from '../../../repositories/turtles';
import eaglesRepository from '../../../repositories/eagles';
import { AnimalsRepository } from '../../../types';
import { AnimalProps } from '../../../../../cache-common/models/animal-props';
import { DuckProps, TurtleProps } from '../../../../../cache-common/models';
import runWithConcurrency from '../../../utils/fetchConcurrency';

const NODE_URL = configService.getValue('NODE_URL');
const DUCK_REBIRTH_DAPP_ADDRESS = configService.getValue('DUCK_REBIRTH_DAPP_ADDRESS');
const TURTLE_REBIRTH_DAPP_ADDRESS = configService.getValue('TURTLE_REBIRTH_DAPP_ADDRESS');
const CANINE_REBIRTH_DAPP_ADDRESS = configService.getValue('CANINE_REBIRTH_DAPP_ADDRESS');
const FELINE_REBIRTH_DAPP_ADDRESS = configService.getValue('FELINE_REBIRTH_DAPP_ADDRESS');
const EAGLE_REBIRTH_DAPP_ADDRESS = configService.getValue('EAGLE_REBIRTH_DAPP_ADDRESS');
const BULL_REBIRTH_DAPP_ADDRESS = configService.getValue('BULL_REBIRTH_DAPP_ADDRESS');

const CONCURRENCY_LIMIT = 5;

const fetchData = async (nftId: string) => {
    const distributionUrl = `${NODE_URL}/assets/${nftId}/distribution`;
    const response = await axios.get(distributionUrl);

    return Object.keys(response.data)[0];
};

const validateRebirth = async (
    animals: Array<AnimalProps | DuckProps | TurtleProps>,
    rebirthDappAddress: string,
    repository: AnimalsRepository,
) => {
    const tasks = animals.map((animal) => async () => {
        const nftOwner = await fetchData(animal.assetId);
        if (nftOwner === rebirthDappAddress) {
            return {
                updateOne: {
                    filter: { assetId: animal.assetId },
                    update: { $set: { excluded: true } },
                },
            };
        }
        return null;
    });

    const results = await runWithConcurrency(tasks, CONCURRENCY_LIMIT);
    const updateOps = results.filter((op) => op !== null);

    if (updateOps.length > 0) {
        await repository.bulkWrite(updateOps);
        console.info(`${updateOps.length} records updated in the repository.`);
    } else {
        console.info('No records to update in this batch.');
    }
};

const excludedProcessor = async () => {
    console.info('=== Starting Animals excluded prop processor ===');
    try {
        const [ducks, turtles, canines, felines, eagles, bulls] = await Promise.all([
            ducksRepository.getAllDuckProps({ excluded: false }),
            turtlesRepository.getAllTurtlesProps({ excluded: false }),
            caninesRepository.getAllCaninesProps({ excluded: false }),
            felinesRepository.getAllFelinesProps({ excluded: false }),
            eaglesRepository.getAllEaglesProps({ excluded: false }),
            bullsRepository.getAllBullsProps({ excluded: false }),
        ]);

        await Promise.all([
            validateRebirth(ducks, DUCK_REBIRTH_DAPP_ADDRESS, ducksRepository),
            validateRebirth(turtles, TURTLE_REBIRTH_DAPP_ADDRESS, turtlesRepository),
            validateRebirth(canines, CANINE_REBIRTH_DAPP_ADDRESS, caninesRepository),
            validateRebirth(felines, FELINE_REBIRTH_DAPP_ADDRESS, felinesRepository),
            validateRebirth(eagles, EAGLE_REBIRTH_DAPP_ADDRESS, eaglesRepository),
            validateRebirth(bulls, BULL_REBIRTH_DAPP_ADDRESS, bullsRepository),
        ]);

        console.info("=== All animals' excluded props have been successfully updated ===");
    } catch (err) {
        console.error('Error while updating excluded props for animals:', err);
    }
};

export default excludedProcessor;
