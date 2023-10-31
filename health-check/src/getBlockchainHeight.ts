import axios from 'axios';
import { BLOCKCHAIN_HEIGHT_ENDPOINT } from './constants';

export async function getBlockchainHeight() {
    const {
        data: { height },
    } = await axios.get<{ height: number }>(BLOCKCHAIN_HEIGHT_ENDPOINT);

    return height;
}

export default getBlockchainHeight;
