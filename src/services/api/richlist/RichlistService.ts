import { getEnv, urlString } from '$shared/utils';
import { Richlist } from '$shared/types/cache-api';
import CommonStatisticsService from '$shared/services/statistics';
import { ASSET } from '$shared/constants';
import { AssetDetails } from '$shared/types';

import { API_URL, NODE_URL } from '$/constants/urls';

import helperService from '../helper';

class RichlistService extends CommonStatisticsService {
    helperService = helperService;

    fetchExcludedRichlist = async (): Promise<Richlist[]> => {
        const { data } = await this.helperService.http.get<Richlist[]>(urlString(`${API_URL}/v1/richlist/excluded`));
        return data || [];
    };

    fetchEggAssets = async (): Promise<number> => {
        const excludedsRichLists = await this.fetchExcludedRichlist();
        const results = await this.getAssets();
        const filteredResults: string[] = Object.keys(results).filter(
            (key) => !excludedsRichLists.some((exc) => exc.address === key),
        );
        let totalEggsValues = 0;
        filteredResults.forEach((key) => {
            totalEggsValues += results[key];
        });
        return Number((totalEggsValues / 1e8).toFixed(2));
    };

    fetchMaxEggsSupply = async (): Promise<number> => {
        const { data } = await this.helperService.http.get(
            `${NODE_URL}/assets/details/${ASSET[getEnv().toUpperCase()].EGG}`,
        );
        return Number(((data as AssetDetails).quantity / 1e8).toFixed(2));
    };

    private async getAssets(): Promise<object> {
        const url = `${NODE_URL}/assets/${ASSET[getEnv().toUpperCase()].EGG}/distribution`;
        const { data: results } = await helperService.http.get<object>(url);
        return results;
    }
}

export default RichlistService;
