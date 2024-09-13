import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import ducksRepository from '../../repositories/ducks';
import { CanineProps, DuckProps, FelineProps } from '../../../../cache-common/models';
import caninesRepository from '../../repositories/canine';
import felinesRepository from '../../repositories/feline';
import turtlesRepository from '../../repositories/turtles';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

const NODE_URL = configService.getValue('NODE_URL');

function extractValue(key: string): string {
    return key.split('_')[1];
}

async function fetchData(endpoint: string, breederDapp: string) {
    try {
        const url = `${NODE_URL}/addresses/data/${DUCK_BREEDER_DAPP_ADDRESS}?matches=.%2A(${endpoint}).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from ${endpoint}`, error);
        throw error;
    }
}

export const fetchParentData = (breederDapp: string) => fetchData('parent%7C_di', breederDapp);
export const fetchDucklingData = () => fetchData('parent%7C_duckling', DUCK_BREEDER_DAPP_ADDRESS);

const processDuckling = async (duck: DuckProps, ducklingData: Array<{ key: string; value: string }>) => {
    const findParentIndex = ducklingData.findIndex(
        (item) => (item.key.endsWith('_parent1') || item.key.endsWith('_parent2')) && item.value === duck.assetId,
    );
    const findParent = ducklingData[findParentIndex];
    if (findParent) {
        try {
            const isParent = findParent.key.endsWith('_parent1') ? 1 : -1;
            const otherParent = ducklingData[findParentIndex + isParent];

            if (!findParent || !otherParent) {
                throw new Error(`Error: Parent data not found, ${duck.assetId}`);
            }

            const tx = extractValue(findParent.key);
            const duckling = ducklingData.find((item) => item.key.endsWith(`${tx}_duckling`));
            if (!duckling) {
                throw new Error(`Error: Duckling data not found, ${duck.assetId}`);
            }

            const parents = [findParent.value, otherParent.value];
            ducksRepository.updateOffspring(findParent.value, otherParent.value, duckling.value, parents, true);
        } catch (err) {
            console.error(err.message);
        }
    }
};

export async function proccessAnimal(
    animal: DuckProps | CanineProps | FelineProps,
    parentData,
    repository,
    isDuck = false,
) {
    const suffix = '_di';

    const child = parentData.find((item) => item?.value === animal.assetId && item.key.endsWith(suffix));

    if (child) {
        try {
            const tx = extractValue(child.key);
            const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
            const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));
            if (!parent1 || !parent2) {
                throw new Error(`Error: Parent data not found for transaction ${JSON.stringify(tx)}`);
            }

            const parents = [parent1.value, parent2.value];

            isDuck
                ? repository.updateOffspring(parent1.value, parent2.value, child.value, parents, false)
                : repository.updateOffspring(parent1.value, parent2.value, child.value, parents);
        } catch (err) {
            console.error(err.message);
        }
    }
}

async function parentsToDuckProcessor() {
    console.log('=== Parents To Ducks Processor ===');
    try {
        const [ducks, parentData, ducklingData] = await Promise.all([
            ducksRepository.getNoParents(),
            fetchParentData(DUCK_BREEDER_DAPP_ADDRESS),
            fetchDucklingData(),
        ]);

        await Promise.all(
            ducks.map((duck) => {
                return {
                    ...processDuckling(duck, ducklingData),
                    ...proccessAnimal(duck, parentData, ducksRepository, true),
                };
            }),
        ).then(() => {
            console.log('=== All Ducks offspring updated ===');
        });
    } catch (error) {
        console.error('ERROR Ducks offspring updated', error);
    }
}

async function parentsToTurtleProcessor() {
    console.log('=== Parents To Turtle Processor ===');
    try {
        const [turtles, parentData] = await Promise.all([
            turtlesRepository.getNoParents(),
            fetchParentData(TURTLES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(
            turtles.map((turtle) => {
                return { ...proccessAnimal(turtle, parentData, turtlesRepository) };
            }),
        ).then(() => {
            console.log('=== All Turtles offspring updated ===');
        });
    } catch (error) {
        console.error('ERROR Turtles offspring updated', error);
    }
}

async function parentsToCanineProcessor() {
    console.log('=== Parents To Canines Processor ===');
    try {
        const [canines, parentData] = await Promise.all([
            caninesRepository.getNoParents(),
            fetchParentData(CANINES_BREEDER_DAPP_ADDRESS),
        ]);
        await Promise.all(
            canines.map((canine) => {
                return proccessAnimal(canine, parentData, caninesRepository);
            }),
        ).then(() => {
            console.log('=== All Canines offspring updated ===');
        });
    } catch (error) {
        console.error('ERROR Canines offspring updated', error);
    }
}
async function parentsToFelineProcessor() {
    console.log('=== Parents To Felines Processor ===');
    try {
        const [felines, parentData] = await Promise.all([
            felinesRepository.getNoParents(),
            fetchParentData(FELINES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(
            felines.map((feline) => {
                return proccessAnimal(feline, parentData, felinesRepository);
            }),
        ).then(() => {
            console.log('=== All Felines offspring updated ===');
        });
    } catch (error) {
        console.error('ERROR Felines offspring updated', error);
    }
}

async function parentsProcessor() {
    console.log('=== Parents Processor ===');
    try {
        await Promise.all([
            parentsToDuckProcessor(),
            parentsToTurtleProcessor(),
            parentsToCanineProcessor(),
            parentsToFelineProcessor(),
        ]);
        console.log('=== All species offspring updated ===');
    } catch (error) {
        console.error('ERROR updating all species offspring', error);
    }
}

export default parentsProcessor;
