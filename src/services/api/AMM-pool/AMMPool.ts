import { headersJson } from '$shared/constants';
import CommonAMMPoolService from '$shared/services/AMM-pool';

import { API_URL, NODE_URL } from '$/constants';

import helperService from '../helper';
import pricesAndBalanceService from '../prices-and-balance';

class FrontendAMMPoolService extends CommonAMMPoolService {
    protected helperService = helperService;

    protected pricesAndBalanceService = pricesAndBalanceService;

    protected API_URL = API_URL;

    calculateRateAfterTrade = async ({
        asset1,
        asset2,
        amountToSwap,
        amm,
    }: {
        asset1: string;
        asset2: string;
        amountToSwap: number;
        amm: string;
    }): Promise<integer> => {
        if (asset1 === asset2) {
            return amountToSwap as integer;
        }

        const response = await helperService.http.post(
            `${NODE_URL}/utils/script/evaluate/${amm}`,
            {
                expr: `readOnlyFunc("${asset1}", "${asset2}", ${amountToSwap})`,
            },
            headersJson,
        );
        return (response.data.result?.value?.[0]?.value?.value?.value || 0) as integer;
    };
}

export default FrontendAMMPoolService;
