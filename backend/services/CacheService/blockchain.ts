import type { ContractData } from '$shared/types';

import { NODE_URL } from '../../constants';
import helperService from '../HelperService';
import { getBaseUrl } from './common';

export const fetchBlockchainData = async (url: string): Promise<ContractData[]> => {
    const baseUrl = await getBaseUrl();

    return helperService.http.get<ContractData[]>(`${baseUrl}${url}`).then((result) => result.data);
};

export const fetchBlockchainKeyData = async <T extends ContractData>(address: string, key: string): Promise<T> => {
    const baseUrl = await getBaseUrl();

    return helperService.http
        .get<T>(`${baseUrl}/${address}/${key}`)
        .catch(() => helperService.http.get<T>(`${NODE_URL}/${address}/${key}`))
        .then((result) => result.data);
};
