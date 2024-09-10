import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import ducksRepository from '../../repositories/ducks';
import { DuckProps } from '../../../../cache-common/models';

const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

function extractValue(key: string): string {
    return key.split('_')[1];
}

async function fetchData(endpoint: string) {
    try {
        const url = `${NODE_URL}/addresses/data/${DUCK_BREEDER_DAPP_ADDRESS}?matches=.%2A(${endpoint}).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error(`Error fetching data from ${endpoint}`, error);
        throw error;
    }
}

export const fetchParentData = () => fetchData('parent%7C_di');
export const fetchDucklingData = () => fetchData('parent%7C_duckling');

const processDuckling = async (duck: DuckProps, ducklingData: Array<{ key: string; value: string }>) => {
    const findParentIndex = ducklingData.findIndex(
        (item) => (item.key.endsWith('_parent1') || item.key.endsWith('_parent2')) && item.value === duck.assetId,
    );
    const findParent = ducklingData[findParentIndex];
    if (findParent) {
        const isParent = findParent.key.endsWith('_parent1') ? 1 : -1;
        const otherParent = ducklingData[findParentIndex + isParent];

        if (!findParent || !otherParent) {
            console.error('Error: Parent data not found', duck.assetId);
            return;
        }

        const tx = extractValue(findParent.key);
        const duckling = ducklingData.find((item) => item.key.endsWith(`${tx}_duckling`));
        if (!duckling) {
            console.error('Error: Duckling data not found', duck.assetId);
            return;
        }

        const parents = [findParent.value, otherParent.value];
        ducksRepository.updateOffspring(findParent.value, otherParent.value, duckling.value, parents, true);
    }
};

export async function processDuck(duck: DuckProps, parentData) {
    const suffix = '_di';

    const child = parentData.find((item) => item?.value === duck.assetId && item.key.endsWith(suffix));

    if (child) {
        const tx = extractValue(child.key);
        const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
        const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));
        if (!parent1 || !parent2) {
            console.error('Error: Parent data not found for transaction', tx);
            return;
        }

        const parents = [parent1.value, parent2.value];
        ducksRepository.updateOffspring(parent1.value, parent2.value, child.value, parents, false);
    }
}

async function parentsToDuckProcessor() {
    console.log('=== Parents To Ducks Processor ===');
    try {
        const [ducks, parentData, ducklingData] = await Promise.all([
            ducksRepository.getNoParents(),
            fetchParentData(),
            fetchDucklingData(),
        ]);

        await Promise.all(
            ducks.map((duck) => {
                return { ...processDuckling(duck, ducklingData), ...processDuck(duck, parentData) };
            }),
        ).then(() => {
            console.log('=== All offspring updated ===');
        });
    } catch (error) {
        console.log('ERROR offspring updated', error);
    }
}

export default parentsToDuckProcessor;
