import BlockchainCursor from '../structures/BlockchainCursor';
import {
    CURRENT_HEIGHT_KEY,
    CURRENT_NFTS_HEIGHT_KEY,
    CURRENT_TXS_HEIGHT_KEY,
} from '../../../cache-common/constants/app-config';

export const blockchainCursor = new BlockchainCursor(CURRENT_HEIGHT_KEY, CURRENT_HEIGHT_KEY);
export const nftsBlockchainCursor = new BlockchainCursor(CURRENT_NFTS_HEIGHT_KEY, CURRENT_NFTS_HEIGHT_KEY);
export const txsBlockchainCursor = new BlockchainCursor(CURRENT_TXS_HEIGHT_KEY, 'CURRENT_TXS_HEIGHT');
