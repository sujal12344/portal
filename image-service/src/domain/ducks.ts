import { getAddress } from '$shared/domain/constants';
import type { CacheApi } from '$shared/types';
import axios from 'axios';

import { assetIdAsFloat } from '../utils';

const DUCK_FARMING_DAPP = getAddress('DUCK_FARMING_DAPP');
const DUCK_HOUSE_DAPP = getAddress('DUCK_HOUSE_DAPP');
const MEGA_DUCK_HOUSE_DAPP = getAddress('MEGA_DUCK_HOUSE_DAPP');
const VEGG_FARMING_DAPP = getAddress('VEGG_FARMING_DAPP');
const XMAS_STBLE_DAPP = getAddress('XMAS_STBLE_DAPP');

const FARMING_SCS = [DUCK_FARMING_DAPP, DUCK_HOUSE_DAPP, MEGA_DUCK_HOUSE_DAPP, XMAS_STBLE_DAPP];
const VEGG_FARMING_SCS = [VEGG_FARMING_DAPP];

export const getDruckParam = (id: string): string => (assetIdAsFloat(id) > 0.5 ? '1' : '2');

export const getDuckColor = (duck: { name: string }): string => duck.name.split('-')[2].split('')[1];

export const onFarming = ({ locks }: { locks: CacheApi.Lock[] }): boolean =>
    locks.some(({ dApp }) => FARMING_SCS.includes(dApp));

export const onVeggFarming = ({ locks }: { locks: CacheApi.Lock[] }): boolean =>
    locks.some(({ dApp }) => VEGG_FARMING_SCS.includes(dApp));

export const getMantleId = async (duckId: string, queryMantleId?: string | null): Promise<string | null> => {
    const VEGG_FARMING_DAPP_ADDRESS = getAddress('VEGG_FARMING_DAPP');
    const mantleKey = `${duckId}_mantleId`;
    const CACHE_READER_URL = process.env.CACHE_READER_URL || 'https://cache.staging.wavesducks.com';

    if (queryMantleId && queryMantleId.trim()) {
        return queryMantleId.trim();
    }

    try {
        const cacheUrl = `${CACHE_READER_URL}/addresses/data/${VEGG_FARMING_DAPP_ADDRESS}?key=${mantleKey}`;
        const { data } = await axios.get<Array<{ key: string; value: string }>>(cacheUrl);
        const entry = Array.isArray(data) ? data[0] : null;
        if (entry?.value) {
            return entry.value;
        }
    } catch (error) {}
};
