import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import { AnimalProps } from '../../../../../cache-common/models/animal-props';
import mutantsRepository from '../../../repositories/mutants';
import turtlesRepository from '../../../repositories/turtles';
import calculateTurtleBasePower from '../../../utils/calculateTurtleBasePower';

const NODE_URL = configService.getValue('NODE_URL');
const MUTANTS_FARMING_DAPP_ADDRESS = configService.getValue('MUTANT_FARMING_DAPP_ADDRESS');

async function fetchBasePowerData(farmingDapp: string) {
    try {
        const url = `${NODE_URL}/addresses/data/${farmingDapp}?matches=.%2A(_basePower).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from _basePower`, error);
        throw error;
    }
}

async function proccessBasePower(animal: AnimalProps, basePowerData, repository) {
    const nft = basePowerData.find((item) => item.key.startsWith(animal.assetId));

    try {
        if (nft) {
            repository.addBasePower(animal.assetId, nft.value);
        }
    } catch (err) {
        console.error(err);
    }
}

// Just Turtles have a calculable base power, so for now just will be created to fix the Turtle issue.
const basePowerTurtleProcessor = async () => {
    console.log('Starting sync base power processor to Turtles');

    try {
        const [turtles] = await Promise.all([turtlesRepository.getTurtlesWithoutBasePower()]);
        await Promise.all(
            turtles.map((turtle) => {
                return turtlesRepository.addBasePower(turtle.assetId, calculateTurtleBasePower(turtle.genotype));
            }),
        ).then(() => {
            console.log('All Turtles Base Power are defined.');
        });
    } catch (error) {
        console.log('ERROR basePower updated', error);
    }
};

const basePowerMutantProcessor = async () => {
    console.log('Starting sync base power processor for Mutants');

    try {
        const [mutants, basePowerData] = await Promise.all([
            mutantsRepository.getMutantsWithoutBasePower(),
            fetchBasePowerData(MUTANTS_FARMING_DAPP_ADDRESS),
        ]);

        await Promise.all(mutants.map((mutant) => proccessBasePower(mutant, basePowerData, mutantsRepository))).then(
            () => {
                console.log('All Mutants Base Power are defined.');
            },
        );
    } catch (error) {
        console.log('ERROR basePower updated', error);
    }
};

const basePowerProcessors = async () => {
    console.log('=== Base Power Processor ===');
    try {
        await Promise.all([basePowerTurtleProcessor(), basePowerMutantProcessor()]);
        console.log('=== All species Base Power ===');
    } catch (error) {
        console.error('ERROR updating all species Base Power', error);
    }
};

export default basePowerProcessors;
