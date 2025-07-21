import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { getAddress } from '$shared/domain/constants';

import { NODE_URL } from '$/constants';
import helperService from '$/services/api/helper';

import { AMMDetails } from '../types';

const ORACLE_DAPP_ADDRESS = getAddress('ORACLE');

const AMMTokens = async () => {
    const fecthPools = await helperService.http.get(
        `${NODE_URL}/addresses/data/${ORACLE_DAPP_ADDRESS}?matches=static_ammAddress`,
    );

    const adressesPool = fecthPools.data[0].value.split(',');
    const poolArray: Array<{ address: string; details: AMMDetails }> = [];

    const tokenRequests = adressesPool.map(async (address) =>
        helperService.http.get(`${NODE_URL}/addresses/data/${address}?matches=static_.*`),
    );

    const responses = await Promise.all(tokenRequests);

    for (const response of responses) {
        const parsedUrl = new URL(response.config.url);
        const address = String(parsedUrl.pathname.split('/').pop());
        const tokens = response.data.find((resp) => resp.key === 'static_tokenIds').value.split(',');
        let name = response.data.find((resp) => resp.key === 'static_poolDomain').value;

        if (name === 'Waves Ducks') {
            name = 'ARKIMALS';
        }

        const details: AMMDetails = {
            tokens,
            name,
            address,
        };
        poolArray.push({ address, details });
    }

    return poolArray;
};
const useAMMTokens = (): UseQueryResult<Array<{ address: string; details: AMMDetails }>> =>
    useQuery({
        queryKey: ['AMMTokens'],
        queryFn: AMMTokens,
    });

export default useAMMTokens;
