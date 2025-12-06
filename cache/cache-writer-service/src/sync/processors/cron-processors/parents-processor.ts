import axios from 'axios';
import { configService } from '../../../../../cache-common/ConfigService';
import bullsRepository from '../../../repositories/bulls';
import caninesRepository from '../../../repositories/canine';
import ducksRepository from '../../../repositories/ducks';
import felinesRepository from '../../../repositories/feline';
import turtlesRepository from '../../../repositories/turtles';
import { AnimalProps } from '../../../../../cache-common/models/animal-props';
import { DuckProps, TurtleProps } from '../../../../../cache-common/models';
import { AnimalsRepository, StateData } from '../../../types';
import eaglesRepository from '../../../repositories/eagles';
import mutantsRepository from '../../../repositories/mutants';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');
const EAGLES_BREEDER_DAPP_ADDRESS = configService.getValue('EAGLES_BREEDER_DAPP_ADDRESS');
const BULLS_BREEDER_DAPP_ADDRESS = configService.getValue('BULLS_BREEDER_DAPP_ADDRESS');
const MUTANTS_BREEDER_DAPP_ADDRESS = configService.getValue('MUTANT_BREEDING_DAPP_ADDRESS');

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
export const fetchChildrenData = (breederDapp: string) => fetchData(`_children`, breederDapp);
export const fetchMutantChildrenData = () => fetchData(`_children`, MUTANTS_BREEDER_DAPP_ADDRESS);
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
                console.error(`Error: Parent data not found, ${duck.assetId}`);
                return;
            }

            const tx = extractValue(findParent.key);
            const duckling = ducklingData.find((item) => item.key.endsWith(`${tx}_duckling`));
            if (!duckling) {
                console.error(`Error: Duckling data not found, ${duck.assetId}`);
                return;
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
    parentData: StateData[],
    childrenData: StateData[],
    repository: Exclude<AnimalsRepository, typeof mutantsRepository>,
    mutantChildrenData?: StateData[],
    isDuck = false,
) {
    try {
        const parent = parentData.find((item) => item?.value === animal.assetId && item.key.includes('_parent')); // used to get the tx;
        const tx = parent?.key?.split('_')[1];

        if (tx) {
            const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
            const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));
            const child = parentData.find((item) => item.key.endsWith(`${tx}_di`));

            if (!parent1 || !parent2) {
                console.error(`Error: Parent data not found for transaction ${JSON.stringify(tx)}`);
                return;
            }
            const parents = [parent1.value, parent2.value];
            await repository.updateOffspring(
                parent1?.value as string,
                parent2?.value as string,
                child?.value as string,
                parents as string[],
                !isDuck,
            );
        }

        let children;
        if (animal.generation === 'O') {
            children = mutantChildrenData.find((data) => data.key.includes(`${animal.assetId}_children`));
        } else {
            children = childrenData.find((data) => data.key.includes(`${animal.assetId}_children`));
        }
        const canBreed = animal.generation !== 'J' && !Number(children?.value); // 0 = true; 1 = false

        await repository.upsertCanBreed(animal.assetId, canBreed);
    } catch (e) {
        console.error(e, animal.assetId);
    }
}

export async function parentsToDuckProcessor() {
    console.info('=== Parents To Ducks Processor ===');
    try {
        const [ducks, parentData, ducklingData, childrenData, mutantChildrenData] = await Promise.all([
            ducksRepository.getAllDuckProps(),
            fetchParentData(DUCK_BREEDER_DAPP_ADDRESS),
            fetchDucklingData(),
            fetchChildrenData(DUCK_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);

        await Promise.all(
            ducks.map((duck) => {
                return {
                    ...processDuckling(duck, ducklingData),
                    ...proccessAnimal(duck, parentData, childrenData, ducksRepository, mutantChildrenData, true),
                };
            }),
        );
        console.info('=== All Ducks data updated ===');
    } catch (error) {
        console.error('ERROR Ducks data updated', error);
    }
}

export async function parentsToTurtleProcessor() {
    console.info('=== Parents To Turtle Processor ===');
    try {
        const [turtles, parentData, childrenData, mutantChildrenData] = await Promise.all([
            turtlesRepository.getAllTurtlesProps(),
            fetchParentData(TURTLES_BREEDER_DAPP_ADDRESS),
            fetchChildrenData(TURTLES_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);

        await Promise.all(
            turtles.map((turtle) => {
                return proccessAnimal(turtle, parentData, childrenData, turtlesRepository, mutantChildrenData);
            }),
        ).then(() => {
            console.info('=== All Turtles data updated ===');
        });
    } catch (error) {
        console.error('ERROR Turtles data updated', error);
    }
}

export async function parentsToCanineProcessor() {
    console.info('=== Parents To Canines Processor ===');
    try {
        const [canines, parentData, childrenData, mutantChildrenData] = await Promise.all([
            caninesRepository.getAllCaninesProps(),
            fetchParentData(CANINES_BREEDER_DAPP_ADDRESS),
            fetchChildrenData(CANINES_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);
        await Promise.all(
            canines.map((canine) => {
                return proccessAnimal(canine, parentData, childrenData, caninesRepository, mutantChildrenData);
            }),
        ).then(() => {
            console.info('=== All Canines data updated ===');
        });
    } catch (error) {
        console.error('ERROR Canines data updated', error);
    }
}

export async function parentsToFelineProcessor() {
    console.info('=== Parents To Felines Processor ===');
    try {
        const [felines, parentData, childrenData, mutantChildrenData] = await Promise.all([
            felinesRepository.getAllFelinesProps(),
            fetchParentData(FELINES_BREEDER_DAPP_ADDRESS),
            fetchChildrenData(FELINES_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);

        await Promise.all(
            felines.map((feline) => {
                return proccessAnimal(feline, parentData, childrenData, felinesRepository, mutantChildrenData);
            }),
        ).then(() => {
            console.info('=== All Felines data updated ===');
        });
    } catch (error) {
        console.error('ERROR Felines data updated', error);
    }
}

export async function parentsToEagleProcessor() {
    console.info('=== Parents To Eagles Processor ===');
    try {
        const [eagles, parentData, childrenData, mutantChildrenData] = await Promise.all([
            eaglesRepository.getAllEaglesProps(),
            fetchParentData(EAGLES_BREEDER_DAPP_ADDRESS),
            fetchChildrenData(EAGLES_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);

        await Promise.all(
            eagles.map((eagle) => {
                return proccessAnimal(eagle, parentData, childrenData, eaglesRepository, mutantChildrenData);
            }),
        ).then(() => {
            console.info('=== All Eagles data updated ===');
        });
    } catch (error) {
        console.error('ERROR Eagles data updated', error);
    }
}

export async function parentsToBullProcessor() {
    console.info('=== Parents To Bulls Processor ===');
    try {
        const [bulls, parentData, childrenData, mutantChildrenData] = await Promise.all([
            bullsRepository.getAllBullsProps(),
            fetchParentData(BULLS_BREEDER_DAPP_ADDRESS),
            fetchChildrenData(BULLS_BREEDER_DAPP_ADDRESS),
            fetchMutantChildrenData(),
        ]);

        await Promise.all(
            bulls.map((bull) => {
                return proccessAnimal(bull, parentData, childrenData, bullsRepository, mutantChildrenData);
            }),
        ).then(() => {
            console.info('=== All Bulls data updated ===');
        });
    } catch (error) {
        console.error('ERROR Bulls data updated', error);
    }
}

export async function parentsToMutantsProcessor() {
    console.info('=== Parents To Mutants Processor ===');
    try {
        const [mutants, parentData] = await Promise.all([
            mutantsRepository.getAllMutantsProps(),
            fetchParentData(MUTANTS_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(
            mutants.map(async (mutant) => {
                try {
                    const parent = parentData.find(
                        (item) => item?.value === mutant.assetId && item.key.endsWith('_di'),
                    ); // used to get the tx;
                    const tx = parent?.key?.split('_')[1];

                    if (tx) {
                        const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
                        const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));

                        if (!parent1 || !parent2) {
                            console.error(`Error: Parent data not found for transaction ${JSON.stringify(tx)}`);
                            return;
                        }
                        const parents: string[] = [parent1.value, parent2.value];

                        for (const parent of parents) {
                            await mutantsRepository.setParentingRelations(parent, mutant.assetId);
                        }
                    }
                } catch (error) {
                    console.error('ERROR Mutants data updated', error);
                }
            }),
        ).then(() => {
            console.info('=== All Mutants data updated ===');
        });
    } catch (error) {
        console.error('ERROR Mutants data updated', error);
    }
}

async function parentsProcessor() {
    console.info('=== Parents Processor ===');
    try {
        await parentsToDuckProcessor();
        await parentsToTurtleProcessor();
        await parentsToCanineProcessor();
        await parentsToFelineProcessor();
        await parentsToEagleProcessor();
        await parentsToBullProcessor();
        await parentsToMutantsProcessor();
        console.info('=== All species data updated ===');
    } catch (error) {
        console.error('ERROR updating all species offspring', error);
    }
}

export default parentsProcessor;
