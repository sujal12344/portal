import axios from 'axios';

import { configService } from '../../../cache-common/ConfigService';
import { IOneContractStateKey } from '../../../cache-common/types';

const NODE_URL = process.env.NODE_URL || 'https://cluster.node.turtlenetwork.eu';

const EGG_ASSET_ID = configService.getValue('EGG_ASSET_ID');

export const fetchCollectiveFarmAddresses = async (): Promise<string[]> => {
    const masterAccountAddress = configService.getValue('COLLECTIVE_FARMS_MASTER_ADDRESS');
    const { data: masterAccountState } = await axios.get<IOneContractStateKey[]>(
        `${NODE_URL}/addresses/data/${masterAccountAddress}`,
    );

    return masterAccountState
        .filter((kv) => kv.key.indexOf(`farm_`) !== -1 && kv.value === true)
        .map((kv) => kv.key.split('_')[1]);
};

export const fetchBlockchainHeight = async (): Promise<number> => {
    const { data } = await axios.get<{ height: number }>(`${NODE_URL}/blocks/height`);

    return data.height;
};

const fetchAssetsDistribution = async (url: string, after?: string): Promise<Record<string, number>> => {
    const {
        data: { hasNext, lastItem, items },
    } = await axios.get<{ hasNext: boolean; lastItem: string; items: Record<string, number> }>(
        after ? url + `?after=${after}` : url,
    );

    if (!hasNext) {
        return items;
    }

    return { ...items, ...(await fetchAssetsDistribution(url, lastItem)) };
};

export const fetchShareTokenDistribution = async (
    assetId: string,
    currentHeight: number,
): Promise<Record<string, number>> => {
    const heightDiff = 1;
    const height = currentHeight - heightDiff;

    return fetchAssetsDistribution(`${NODE_URL}/assets/${assetId}/distribution/${height}/limit/1000`);
};

export const getEggsBalance = async (address: string): Promise<number> => {
    if (!address) {
        return 0;
    }
    const {
        data: { balance },
    } = await axios.get(`${NODE_URL}/assets/balance/${address}/${EGG_ASSET_ID}`);

    return balance;
};

export const getWavesBalance = async (address: string): Promise<number> => {
    const {
        data: { balance },
    } = await axios.get(`${NODE_URL}/addresses/balance/${address}`);

    return balance;
};

export const fetchCollectiveFarmLocked = async (address: string): Promise<boolean> => {
    const { data: cfStake } = await axios.get<IOneContractStateKey[]>(`${NODE_URL}/addresses/data/${address}`);

    const locked = cfStake.find((kv) => kv.key == 'locked_investments');
    return locked ? locked.value : false;
};
