import axios from 'axios';

import { configService } from '../config/ConfigService';
import CacheMap from '../structures/CacheMap';
import { BackendException } from '../structures/exceptions';
import type { BlockHeader } from '../types';
import { log, measureTimeSpent } from '../utils';

const NODE_URL = configService.getValue('NODE_URL');
const RESERVE_NODE_URL = configService.getValue('RESERVE_NODE_URL');

class BlockchainService {
    private blockHeaderCache = new CacheMap<number, Promise<BlockHeader>>();

    public currentHeight: number;

    async init(): Promise<BlockHeader> {
        return axios
            .get<BlockHeader>(`${NODE_URL}/blocks/headers/last`)
            .catch(() => axios.get<BlockHeader>(`${RESERVE_NODE_URL}/blocks/headers/last`))
            .then(
                ({ data }) => {
                    this.currentHeight = data.height;
                    log('[BLOCKCHAIN_SERVICE] init complete on height', this.currentHeight);
                    return data;
                },
                (e) => {
                    throw new BackendException(e);
                },
            );
    }

    async getEntropyBlockHeader(): Promise<BlockHeader> {
        const entropyBlockHeight = this.currentHeight - 3;

        return this.blockHeaderCache.getOr(entropyBlockHeight, async () => {
            const { start, logTime } = measureTimeSpent();
            start('[BLOCKCHAIN SERVICE]', 'getting entropy block header at height', entropyBlockHeight);
            const header = await axios
                .get<BlockHeader>(`${NODE_URL}/blocks/headers/at/${entropyBlockHeight}`)
                .catch(() => axios.get<BlockHeader>(`${RESERVE_NODE_URL}/blocks/headers/at/${entropyBlockHeight}`))
                .then(
                    ({ data }) => data,
                    (e) => {
                        throw new BackendException(e);
                    },
                );
            logTime((spent) => [
                '[BLOCKCHAIN SERVICE]',
                'got entropy block header at height',
                entropyBlockHeight,
                'in',
                spent.total,
                'seconds',
            ]);

            return header;
        });
    }
}

const blockchainService = new BlockchainService();

export default blockchainService;
