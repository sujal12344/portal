import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import ducksRepository from '../../repositories/ducks';
import { DuckProps } from '../../../../cache-common/models';

const BREEDER_DAPP_ADDRESS = configService.getValue('BREEDER_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

function extractValue(key: string): string {
    return key.split('_')[1];
}

export async function fetchParentData() {
    try {
        const url = `${NODE_URL}/addresses/data/${BREEDER_DAPP_ADDRESS}?matches=.%2A(parent%7C_di).%2A`;
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error('Error fetching parent data', error);
    }
}

export async function processDuck(duck: DuckProps, parentData) {
    const suffix = '_di';
    const child = parentData.find((item) => item?.value === duck.assetId && item.key.endsWith(suffix));
    if (child) {
        const tx = extractValue(child.key);
        const parent1 = parentData.find((item) => item.key.endsWith(`${tx}_parent1`));
        const parent2 = parentData.find((item) => item.key.endsWith(`${tx}_parent2`));
        if (!parent1 || !parent2) {
            console.error('Error: Parent data not found', duck.assetId);
            return;
        }
        const parents = [parent1.value, parent2.value];
        ducksRepository.updateOffspring(parent1.value, parent2.value, child.value, parents);
    }
}

async function parentsToDuckProcessor() {
    console.log('=== Parents To Ducks Processor ===');
    try {
        const [ducks, parentData] = await Promise.all([ducksRepository.getNoParents(), fetchParentData()]);

        Promise.all(ducks.map((duck) => processDuck(duck, parentData))).then(() => {
            console.log('=== All offspring updated ===');
        });
    } catch (error) {
        console.log('ERROR offspring updated', error);
    }
}

export default parentsToDuckProcessor;
