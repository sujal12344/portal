import { useQuery, UseQueryResult } from 'react-query';

import { getAddress, getAssetID } from '$shared/domain/constants';

import priceAndBalanceService from '$/services/api/prices-and-balance';

const SPICE_ASSET_ID = getAssetID('SPICE');
const HUNT_TRANSFER_ADDRESS = getAddress('HUNT_TRANSFER_ADDRESS');

const useSpiceAccountBalance = (): UseQueryResult<integer> =>
    useQuery(
        'duck-hunt-spice-account-balance',
        async () => priceAndBalanceService.getAssetBalance(SPICE_ASSET_ID, HUNT_TRANSFER_ADDRESS),
        { cacheTime: 0 },
    );

export default useSpiceAccountBalance;
