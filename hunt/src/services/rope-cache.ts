import axios from 'axios';

import { configService } from '../config/ConfigService';
import { log } from '../utils';

const CACHE_READER_URL = configService.getValue('CACHE_READER_URL');
const ROPE_DAPP_ADDRESS = configService.getValue('ROPE_DAPP_ADDRESS');
const NODE_URL = configService.getValue('NODE_URL');

interface ContractDataKey {
    key: string;
    type: string;
    value: string | number | boolean | null;
}

/**
 * Service to fetch rope data from cache with blockchain fallback
 * This replaces the need for ropeStorage ContractDataStorage
 *
 * Fallback mechanism:
 * 1. Try cache first (fast)
 * 2. If cache returns no data, query blockchain node directly via REST API
 * 3. This handles historical rope data that existed before cache was configured
 *
 * Note: The old ropeStorage also handled booster activation from blockchain updates.
 * Boosters purchased from ROPE_DAPP need to be activated separately.
 * Consider adding periodic sync or webhook for real-time booster activation.
 */
class RopeCacheService {
    /**
     * Check if an egg has been roped by a specific user
     * This is the main function that replaces ropeStorage.isRoped()
     *
     * Strategy:
     * 1. Check cache first
     * 2. If not in cache, fallback to blockchain node
     */
    async isRoped(eggId: string, userAddress: string): Promise<boolean> {
        try {
            const key = `eggId_${eggId}_${userAddress}`;
            log('[IS_ROPED][CHECKING]', { eggId, userAddress, key });

            // Try cache first
            const cacheData = await this.fetchRopeDataByKey(key);

            if (cacheData !== null) {
                log('[IS_ROPED][CACHE_HIT]', { eggId, userAddress, data: cacheData });
                return true;
            }

            // Cache miss - fallback to blockchain
            log('[IS_ROPED][CACHE_MISS] Falling back to blockchain', { eggId, userAddress, key });
            const blockchainData = await this.fetchRopeDataFromBlockchain(key);
            const isRoped = blockchainData !== null;

            log('[IS_ROPED][BLOCKCHAIN_RESULT]', { eggId, userAddress, isRoped, data: blockchainData });
            return isRoped;
        } catch (e) {
            log('[ERROR][IS_ROPED]', eggId, userAddress, e);
            return false;
        }
    }

    /**
     * Get rope data for a specific egg and user (amount and distance)
     * Also uses blockchain fallback if cache miss
     */
    async getRopedEggData(eggId: string, userAddress: string): Promise<{ amount: number; distance: number } | null> {
        try {
            const key = `eggId_${eggId}_${userAddress}`;

            // Try cache first
            let data = await this.fetchRopeDataByKey(key);

            // Fallback to blockchain if cache miss
            if (!data) {
                log('[GET_ROPED_EGG_DATA][CACHE_MISS] Falling back to blockchain', { eggId, userAddress });
                data = await this.fetchRopeDataFromBlockchain(key);
            }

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
            const url = `${CACHE_READER_URL}/api/v1/addresses/data/${ROPE_DAPP_ADDRESS}`;
            log('[FETCH_ROPE_DATA][CACHE_REQUEST]', { url, key, ROPE_DAPP_ADDRESS });

            const { data } = await axios.get<ContractDataKey[]>(url, {
                params: { key },
            });

            log('[FETCH_ROPE_DATA][CACHE_RESPONSE]', { key, dataLength: data?.length, firstItem: data?.[0] });
            return data?.[0] ?? null;
        } catch (e) {
            log('[ERROR][FETCH_ROPE_DATA_BY_KEY]', key, e);
            return null;
        }
    }

    /**
     * Fetch rope data directly from blockchain node via REST API
     * This is the fallback when cache doesn't have the data
     * Used for historical rope transactions that existed before cache was configured
     *
     * Uses the /addresses/data/{address}/{key} endpoint to query a single data entry
     */
    private async fetchRopeDataFromBlockchain(key: string): Promise<ContractDataKey | null> {
        try {
            const url = `${NODE_URL}/addresses/data/${ROPE_DAPP_ADDRESS}/${encodeURIComponent(key)}`;
            log('[FETCH_ROPE_DATA][BLOCKCHAIN_REQUEST]', { url, key, ROPE_DAPP_ADDRESS, NODE_URL });

            const { data } = await axios.get(url);

            if (!data || !data.key) {
                log('[FETCH_ROPE_DATA][BLOCKCHAIN_RESPONSE]', { key, found: false });
                return null;
            }

            const result: ContractDataKey = {
                key: data.key,
                type: data.type,
                value: data.value,
            };

            log('[FETCH_ROPE_DATA][BLOCKCHAIN_RESPONSE]', { key, found: true, data: result });
            return result;
        } catch (e: any) {
            // 404 means key doesn't exist on blockchain - this is expected for eggs that were never roped
            if (e?.response?.status === 404) {
                log('[FETCH_ROPE_DATA][BLOCKCHAIN_RESPONSE]', { key, found: false, reason: 'NOT_FOUND' });
                return null;
            }

            log('[ERROR][FETCH_ROPE_DATA_FROM_BLOCKCHAIN]', key, e?.message || e);
            return null;
        }
    }
}

const ropeCacheService = new RopeCacheService();

export default ropeCacheService;
