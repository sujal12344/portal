import axios from 'axios';

import type { OpenseaNft } from '$shared/types';
import { urlString } from '$shared/utils';
import { log } from '$shared/services/log';

import { API_URL } from '$/constants';

const getNftByAssetId = async (duckId: string): Promise<OpenseaNft | undefined> => {
    try {
        const { data } = await axios.get<OpenseaNft>(urlString(`${API_URL}/v1/opensea-nfts/${duckId}`));

        return data;
    } catch (e) {
        log('NFT not found', e);

        return undefined;
    }
};

export default getNftByAssetId;
