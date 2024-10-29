// eslint-disable-next-line import/no-relative-packages
import { ASSET } from '../../../shared/constants';
// eslint-disable-next-line import/no-relative-packages
import { EggsRichlist } from '$shared/types/cache-api';
import { AssetDetails, CacheApi } from '../../../shared/types';
import { NODE_URL } from '../../constants';
import helperService from '../HelperService';
import { getMany } from './common';
// eslint-disable-next-line import/no-relative-packages
import { getEnv } from '../../../shared/utils';

export const fetchExcludedRichlist = async (): Promise<CacheApi.Richlist[]> =>
    getMany<CacheApi.Richlist>(`/v1/richlist/excluded`);

export const fetchTotalCirculatingEggs = async (assets: { [key: string]: string }): Promise<number> => {
    const excludeds = await getMany<CacheApi.Richlist>(`/v1/richlist/excluded`);
    const filteredResults: string[] = Object.keys(assets).filter(
        (key) => !excludeds.some((exc) => exc.address === key),
    );
    let totalEggsValues = 0;
    filteredResults.forEach((key) => {
        totalEggsValues += Number(assets[key]);
    });
    return totalEggsValues;
};

export const fetchRichlist = async (assets: { [key: string]: string }): Promise<EggsRichlist> => {
    const maxSupply = 600_000;
    const circulating = await fetchTotalCirculatingEggs(assets);
    const { data } = await helperService.http.get(`${NODE_URL}/assets/details/${ASSET[getEnv().toUpperCase()].EGG}`);
    const totalSupply = (data as AssetDetails).quantity;
    return { circulating, totalSupply, maxSupply };
};
