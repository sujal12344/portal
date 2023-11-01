import { BLOCK_SENSITIVITY } from './constants';
import getBlockchainHeight from './getBlockchainHeight';
import { ServiceHealthResult } from './types';

export async function checkBlockchainHeight(heights: ServiceHealthResult['dependencies']) {
    const height = await getBlockchainHeight();

    if (!height) {
        throw new Error(`Failed to get blockchain height from node`);
    }

    if (!heights['CURRENT_HEIGHT']) {
        throw new Error(`CURRENT_HEIGHT not found`);
    }

    if (heights['CURRENT_HEIGHT'] + BLOCK_SENSITIVITY < height) {
        throw new Error(`Current cache service height is backward ${heights['CURRENT_HEIGHT'] - height} blocks`);
    }
}

export default checkBlockchainHeight;
