import { useQuery, UseQueryResult } from 'react-query';

import { getAddress } from '$shared/domain/constants';

import helperService from '$/services/api/helper';
import { NODE_URL } from '$/constants';

import { AMMDetails } from '../types';

const ORACLE_DAPP_ADDRESS = getAddress('ORACLE');

const AMMTokens = async () => {
    const fecthPools = await helperService.http.get(
        `${NODE_URL}/addresses/data/${ORACLE_DAPP_ADDRESS}?matches=static_ammAddress`,
    );

    const adressesPool = fecthPools.data[0].value.split(',');
    const poolArray: Array<{ address: string; details: AMMDetails }> = [];

    const tokenRequests = adressesPool.map((address) =>
        helperService.http.get(`${NODE_URL}/addresses/data/${address}?matches=static_.*`),
    );

    const responses = await Promise.all(tokenRequests);

    for (const response of responses) {
        const parsedUrl = new URL(response.config.url);
        const address = String(parsedUrl.pathname.split('/').pop());
        const tokens = response.data.find((resp) => resp.key === 'static_tokenIds').value.split(',');
        const details: AMMDetails = {
            tokens,
            name: response.data.find((resp) => resp.key === 'static_poolDomain').value,
            address,
        };
        poolArray.push({ address, details });
    }

    return poolArray;
};
const useAMMTokens = (): UseQueryResult<Array<{ address: string; details: AMMDetails }>> =>
    useQuery('AMMTokens', AMMTokens);

export default useAMMTokens;
