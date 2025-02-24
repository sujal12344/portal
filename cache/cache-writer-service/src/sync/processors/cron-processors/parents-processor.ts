import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import turtlesRepository from '../../../repositories/turtles';
import { AnimalProps } from '../../../../../cache-common/models/animal-props';
import { DuckProps, DuckPropsModel, TurtleProps } from '../../../../../cache-common/models';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const LOOT_BOXES_DAPP_ADDRESS = configService.getValue('LOOT_BOXES_DAPP_ADDRESS');

const NODE_URL = configService.getValue('NODE_URL');

function extractValue(key: string): string {
    return key.split('_')[1];
}

async function fetchData(endpoint: string, breederDapp: string) {
    try {
        const url = `${NODE_URL}/addresses/data/${breederDapp}?matches=.%2A(${endpoint}).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from ${endpoint}`, error);
        throw error;
    }
}

export const fetchParentData = (breederDapp: string) => fetchData('parent%7C_di', breederDapp);
export const fetchMirroredData = () => fetchData(`${LOOT_BOXES_DAPP_ADDRESS}%7C_children`, DUCK_BREEDER_DAPP_ADDRESS);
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
    animal: DuckProps | TurtleProps | AnimalProps,
    parentData,
    repository,
    isDuck = false,
) {
    const parent = parentData.find((item) => item?.value === animal.assetId && item.key.includes('_parent')); // used to get the tx;
    const tx = parent?.key?.split('_')[1];
    if (tx) {
        try {
            const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
            const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));
            const child = parentData.find((item) => item.key.endsWith(`${tx}_di`));

            if (!parent1 || !parent2) {
                throw new Error(`Error: Parent data not found for transaction ${JSON.stringify(tx)}`);
            }

            const parents = [parent1.value, parent2.value];
            await repository.updateOffspring(parent1.value, parent2.value, child.value, parents, !isDuck);
        } catch (err) {
            console.error(err.message);
        }
    }
}

async function processMirroredAnimal(animal: DuckProps, parentData, resetMirrorred: boolean) {
    try {
        if (resetMirrorred) {
            await DuckPropsModel.updateMany({}, { $unset: { mirrorDuckCanBreed: '' } });
        }
        const mirroredData = parentData.find(
            (data) => data.key.includes(LOOT_BOXES_DAPP_ADDRESS) && data.value === animal.assetId,
        );
        if (mirroredData) {
            const childrenData = parentData.find((data) => data.key.includes(`${animal.assetId}_children`));
            const childrenValue = Number(childrenData?.value) as 0 | 1;
            if (typeof childrenValue === 'number') {
                await ducksRepository.upsetMirrorDuckCanBreed(animal.assetId, !Boolean(childrenValue));
            }
        } else {
            await DuckPropsModel.updateOne({ assetId: animal.assetId }, { mirrorDuckCanBreed: '' });
        }
        return;
    } catch (error) {
        console.log(error);
    }
}

export async function parentsToDuckProcessor(resetMirrored: boolean) {
    console.log('=== Parents To Ducks Processor ===');
    try {
        const [ducks, parentData, ducklingData, mirroredData] = await Promise.all([
            ducksRepository.getNoParents(),
            fetchParentData(DUCK_BREEDER_DAPP_ADDRESS),
            fetchDucklingData(),
            fetchMirroredData(),
        ]);

        await Promise.all(
            ducks.map((duck) => {
                return {
                    ...processDuckling(duck, ducklingData),
                    ...proccessAnimal(duck, parentData, ducksRepository, true),
                };
            }),
        );
        console.log('=== All Ducks offspring updated ===');
        await Promise.all(
            ducks
                .filter((duck) => duck.parents.length === 0 && duck.generation !== 'G' && duck.generation !== 'J')
                .map((duck) => processMirroredAnimal(duck, mirroredData, resetMirrored)),
        );
        console.log(' === All mirrored can breed updated ===');
    } catch (error) {
        console.error('ERROR Ducks offspring updated', error);
    }
}

export async function parentsToTurtleProcessor() {
    console.log('=== Parents To Turtle Processor ===');
    try {
        const [turtles, parentData] = await Promise.all([
            turtlesRepository.getNoParents(),
            fetchParentData(TURTLES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(
            turtles.map((turtle) => {
                return proccessAnimal(turtle, parentData, turtlesRepository);
            }),
        ).then(() => {
            console.log('=== All Turtles offspring updated ===');
        });
    } catch (error) {
        console.error('ERROR Turtles offspring updated', error);
    }
}

export async function parentsToCanineProcessor() {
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
export async function parentsToFelineProcessor() {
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

async function parentsProcessor(resetMirrored = false) {
    console.log('=== Parents Processor ===');
    try {
        await parentsToDuckProcessor(resetMirrored),
            await parentsToTurtleProcessor(),
            await parentsToCanineProcessor(),
            await parentsToFelineProcessor(),
            console.log('=== All species offspring updated ===');
    } catch (error) {
        console.error('ERROR updating all species offspring', error);
    }
}

export default parentsProcessor;
