import { BLOCK_SENSITIVITY } from './constants';
import getBlockchainHeight from './getBlockchainHeight';
import { ServiceHealthResult } from './types';

export async function checkBlockchainHeight(heights: ServiceHealthResult['dependencies']) {
    const height = await getBlockchainHeight();

    if (!height) {
        throw new Error(`Failed to get blockchain height from node`);
    }

    const errors: string[] = [];

    // Check MAIN stream (CURRENT_HEIGHT)
    if (heights['CURRENT_HEIGHT']) {
        const mainLag = height - heights['CURRENT_HEIGHT'];
        if (mainLag > BLOCK_SENSITIVITY) {
            errors.push(`MAIN stream is ${mainLag} blocks behind (height: ${heights['CURRENT_HEIGHT']})`);
        }
    } else {
        errors.push(`MAIN stream (CURRENT_HEIGHT) not found`);
    }

    // Check NFT stream (CURRENT_NFTS_HEIGHT)
    if (heights['CURRENT_NFTS_HEIGHT']) {
        const nftLag = height - heights['CURRENT_NFTS_HEIGHT'];
        if (nftLag > BLOCK_SENSITIVITY) {
            errors.push(`NFT stream is ${nftLag} blocks behind (height: ${heights['CURRENT_NFTS_HEIGHT']})`);
        }
    } else {
        errors.push(`NFT stream (CURRENT_NFTS_HEIGHT) not found`);
    }

    // Check TXS stream (CURRENT_TXS_HEIGHT)
    if (heights['CURRENT_TXS_HEIGHT']) {
        const txsLag = height - heights['CURRENT_TXS_HEIGHT'];
        if (txsLag > BLOCK_SENSITIVITY) {
            errors.push(`TXS stream is ${txsLag} blocks behind (height: ${heights['CURRENT_TXS_HEIGHT']})`);
        }
    } else {
        errors.push(`TXS stream (CURRENT_TXS_HEIGHT) not found`);
    }

    if (errors.length > 0) {
        throw new Error(errors.join(' | '));
    }
}

export default checkBlockchainHeight;
