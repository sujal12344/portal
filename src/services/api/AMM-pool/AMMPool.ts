import CommonAMMPoolService from '$shared/services/AMM-pool';
import { getAddress } from '$shared/domain/constants';
import { headersJson } from '$shared/constants';

import { API_URL, NODE_URL } from '$/constants';

import helperService from '../helper';
import pricesAndBalanceService from '../prices-and-balance';

const AMM_DAPP_ADDRESS = getAddress('AMM_DAPP_ADDRESS');

class FrontendAMMPoolService extends CommonAMMPoolService {
    protected helperService = helperService;

    protected pricesAndBalanceService = pricesAndBalanceService;

    protected API_URL = API_URL;

    calculateRateAfterTrade = async ({
        asset1,
        asset2,
        amountToSwap,
    }: {
        asset1: string;
        asset2: string;
        amountToSwap: number;
    }): Promise<integer> => {
        if (asset1 === asset2) {
            return amountToSwap as integer;
        }

        const response = await helperService.http.post(
            `${NODE_URL}/utils/script/evaluate/${AMM_DAPP_ADDRESS}`,
            {
                expr: `readOnlyFunc("${asset1}", "${asset2}", ${amountToSwap})`,
            },
            headersJson,
        );

        return (response.data.result?.value?.[0]?.value?.value?.value || 0) as integer;
    };
}

export default FrontendAMMPoolService;
