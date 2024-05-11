import axios from 'axios';
import { configService } from '../../../../cache-common/ConfigService';
import ducksRepository from '../../repositories/ducks';
import { DuckProps } from '../../../../cache-common/models';
import { error } from 'console';
//import pLimit from 'p-limit';

const BREEDER_DAPP_ADDRESS = configService.getValue('BREEDER_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

function extractValue(key: string): string {
    return key.split('_')[1];
}

export async function fetchParentData() {
    const url = `${NODE_URL}/addresses/data/${BREEDER_DAPP_ADDRESS}?matches=.%2A(parent%7C_di).%2A`;
    const response = await axios.get(url);
    return response.data;
}

export async function processDuck(duck: DuckProps, parentData) {
    const keys = ['_parent1', '_parent2'];
    for (const suffix of keys) {
        const index = parentData.findIndex((item) => item?.value === duck.assetId && item.key.endsWith(suffix));
        if (index !== -1) {
            const parent = parentData[index];
            const siblingIndex = suffix === '_parent1' ? index + 1 : index - 1;
            const siblingParent = parentData[siblingIndex];
            const assetIdParent1 = extractValue(parent.key);
            const assetIdParent2 = extractValue(siblingParent.key);
            const childKey = `${suffix === '_parent1' ? assetIdParent1 : assetIdParent2}_di`;
            const child = parentData.find((item) => item.key.endsWith(childKey));

            if (child) {
                const parents = [parent.value, siblingParent.value];
                ducksRepository.updateOffspring(parent.value, child.value, parents);
            }
        }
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
    } finally {
        setTimeout(parentsToDuckProcessor, 43200000);
    }
}

export default parentsToDuckProcessor;
