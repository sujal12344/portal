import { getEnv, urlString } from '$shared/utils';
import { EggsRichlist, Richlist } from '$shared/types/cache-api';
import CommonStatisticsService from '$shared/services/statistics';
import { ASSET } from '$shared/constants';

import { API_URL, NODE_URL } from '$/constants/urls';

import helperService from '../helper';

class RichlistService extends CommonStatisticsService {
    helperService = helperService;

    fetchEggsRichlist = async (): Promise<EggsRichlist> => {
        const assets = await this.getAssets();
        const { data } = await this.helperService.http.get<EggsRichlist>(urlString(`${API_URL}/v1/richlist/eggs`), {
            params: assets,
        });
        return data;
    };

    fetchExcludedRichlist = async (): Promise<Richlist[]> => {
        const { data } = await this.helperService.http.get<Richlist[]>(urlString(`${API_URL}/v1/richlist/excluded`));
        return data || [];
    };

    fetchTotalCirculatingEggs = async (): Promise<number> => {
        const { circulating } = await this.fetchEggsRichlist();
        return Number((circulating / 1e8).toFixed(2));
    };

    fetchMaxEggsSupply = async (): Promise<number> => {
        const { totalSupply } = await this.fetchEggsRichlist();
        return Number((totalSupply / 1e8).toFixed(2));
    };

    private async getAssets(): Promise<Record<string, number>> {
        const url = `${NODE_URL}/assets/${ASSET[getEnv().toUpperCase()].EGG}/distribution`;
        const { data: results } = await helperService.http.get<Record<string, number>>(url);
        return results;
    }
}

export default RichlistService;
