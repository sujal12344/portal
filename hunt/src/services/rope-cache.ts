import axios from 'axios';

import { configService } from '../config/ConfigService';
import { log } from '../utils';

const CACHE_READER_URL = configService.getValue('CACHE_READER_URL');
const ROPE_DAPP_ADDRESS = configService.getValue('ROPE_DAPP_ADDRESS');

interface ContractDataKey {
    key: string;
    type: string;
    value: string | number | boolean | null;
}

/**
 * Service to fetch rope data directly from cache instead of maintaining in-memory storage
 * This replaces the need for ropeStorage ContractDataStorage
 *
 * Note: The old ropeStorage also handled booster activation from blockchain updates.
 * Boosters purchased from ROPE_DAPP need to be activated separately.
 * Consider adding periodic sync or webhook for real-time booster activation.
 */
class RopeCacheService {
    /**
     * Check if an egg has been roped by a specific user
     * This is the main function that replaces ropeStorage.isRoped()
     */
    async isRoped(eggId: string, userAddress: string): Promise<boolean> {
        try {
            const key = `eggId_${eggId}_${userAddress}`;
            const data = await this.fetchRopeDataByKey(key);
            return data !== null;
        } catch (e) {
            log('[ERROR][IS_ROPED]', eggId, userAddress, e);
            return false;
        }
    }

    /**
     * Get rope data for a specific egg and user (amount and distance)
     */
    async getRopedEggData(eggId: string, userAddress: string): Promise<{ amount: number; distance: number } | null> {
        try {
            const key = `eggId_${eggId}_${userAddress}`;
            const data = await this.fetchRopeDataByKey(key);

            if (!data || !data.value) {
                return null;
            }

            const [amount, distance] = String(data.value).split(';');

            return {
                amount: Number(amount),
                distance: Number(distance),
            };
        } catch (e) {
            log('[ERROR][GET_ROPED_EGG_DATA]', eggId, userAddress, e);
            return null;
        }
    }

    /**
     * Fetch rope data by key from cache reader service
     */
    private async fetchRopeDataByKey(key: string): Promise<ContractDataKey | null> {
        try {
            const { data } = await axios.get<ContractDataKey[]>(
                `${CACHE_READER_URL}/api/v1/addresses/data/${ROPE_DAPP_ADDRESS}`,
                {
                    params: { key },
                },
            );

            return data?.[0] ?? null;
        } catch (e) {
            log('[ERROR][FETCH_ROPE_DATA_BY_KEY]', key, e);
            return null;
        }
    }
}

const ropeCacheService = new RopeCacheService();

export default ropeCacheService;
