import { Assets } from '$shared/constants';
import { ASSETS_BIMAP, getAddress } from '$shared/domain/constants';
import { ContractIntegerData } from '$shared/types';
import { urlString } from '$shared/utils';
import type CommonHelperService from '../helper';
import type CommonPricesAndBalanceService from '../prices-and-balance';
import { TOKEN_INFO } from '../prices-and-balance/CommonPrices&BalanceService';
import { Balance } from './types';

const AMM_DAPP_ADDRESS = getAddress('AMM_DAPP_ADDRESS');

abstract class CommonAMMPoolService {
    protected abstract helperService: CommonHelperService;
    protected abstract pricesAndBalanceService: CommonPricesAndBalanceService;
    protected abstract API_URL: string;
    startTimerPoolDaily = 1679961601000;
    getAvailableAssets = async (): Promise<string[]> => {
        const { data: staticTokenIds } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, {
                key: ['static_tokenIds'],
            }),
            false,
        );
        const { value } = staticTokenIds[0];
        return value.split(',');
    };

    getUserShare = async (userAddress): Promise<number> => {
        const { data: indexStaked } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, {
                key: [`${userAddress}_indexStaked`, 'global_indexStaked'],
            }),
            false,
        );
        return indexStaked[0].value / indexStaked[1].value;
    };

    getState = async (): Promise<Array<{ key: string; value: any }>> => {
        const { data: state } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`),
            false,
        );

        return state;
    };

    getBlockchainBalances = async (): Promise<Array<{ key: string; value: any }>> => {
        const { data } = await this.helperService.fetchData(urlString(`assets/balance/${AMM_DAPP_ADDRESS}`), false);

        return data.balances;
    };

    getBalances = async (globalBalances, tokenWeights): Promise<Balance[]> => {
        const tokenWeightsPercentages = tokenWeights[0].value.split(',');
        return Promise.all(
            globalBalances.map(async ({ key, value }, index) => {
                const assetId = key.split('_')[1];
                const assetKey = ASSETS_BIMAP.getByValue(assetId)!;
                const { price, decimals } = await this.pricesAndBalanceService.getAssetPrice(assetKey, 'USDT');

                return {
                    title: TOKEN_INFO[assetKey].title,
                    cover: TOKEN_INFO[assetKey].cover,
                    weight: Number(tokenWeightsPercentages[index]),
                    balance: value / TOKEN_INFO[assetKey].decimals,
                    value: ((price / decimals) * value) / TOKEN_INFO[assetKey].decimals,
                    price: price / decimals,
                    assetId,
                    assetKey,
                    decimals: TOKEN_INFO[assetKey].decimals,
                    tokenValue: value,
                    index: value / globalBalances[0].value,
                };
            }),
        );
    };

    getAssetToAssetPrice = async (fromAssetId: string, toAssetId: string): Promise<number> => {
        if (fromAssetId === toAssetId) {
            return Promise.resolve(1);
        }

        const { data: globalBalances } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, {
                matches: 'global_.*?_balance',
            }),
            false,
        );

        const { value: fromAssetBalance } = globalBalances.find(
            ({ key }) => key === `global_${fromAssetId}_balance`,
        ) ?? { value: 0 };
        const { value: toAssetBalance } = globalBalances.find(({ key }) => key === `global_${toAssetId}_balance`) ?? {
            value: 0,
        };

        return toAssetBalance / fromAssetBalance;
    };

    getAssetIdToken = (data) => {
        const tokenList: { tokenId: string; value: number }[] = [];
        Object.keys(data).forEach((token) => {
            const tokenId = data[token].key.split('_')[2];
            const volumeValue = data[token].value;
            const volumeDailyToken = {
                tokenId: tokenId,
                value: volumeValue,
            };
            tokenList.push(volumeDailyToken);
        });
        return tokenList;
    };

    getPoolDailyRevenue = async () => {
        const daysPassed = this.helperService.getDaysPassed(this.startTimerPoolDaily);
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, { matches: `reveneu_day_.*_${daysPassed}` }),
            false,
        );
        if (data === undefined) {
            return 0;
        }
        const revenueList = this.getAssetIdToken(data);
        const valueAllRevenue = await this.calculateAllAssetsCurrentValue(revenueList);

        return valueAllRevenue;
    };

    getPoolMonthlyVolume = async () => {
        const monthlyVolumeData: [number, number][] = [];
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, { matches: `volume_day_.*_.*` }),
            false,
        );
        const today = this.helperService.getDaysPassed(this.startTimerPoolDaily);
        for (let index = 0; index < 7; index++) {
            const pattern = `volume_day_.*_${today - index}`;
            const matchingItems = data.filter((item: any) => {
                return item.key.match(new RegExp(pattern));
            });
            const day = this.helperService.getConvertedDay(this.startTimerPoolDaily, today - index);
            if (matchingItems.length === 0) {
                monthlyVolumeData.push([day, 0]);
            }
            const dailyVolume = this.getAssetIdToken(matchingItems);
            const valueAllVolume = await this.calculateAllAssetsCurrentValue(dailyVolume);
            monthlyVolumeData.push([day, parseFloat(valueAllVolume.toFixed(2))]);
        }
        return monthlyVolumeData;
    };

    getPoolDailyVolume = async () => {
        const daysPassed = this.helperService.getDaysPassed(this.startTimerPoolDaily);
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${AMM_DAPP_ADDRESS}`, { matches: `volume_day_.*_${daysPassed}` }),
            false,
        );
        if (data === undefined) {
            return 0;
        }
        const volumeList = this.getAssetIdToken(data);
        const valueAllVolume = await this.calculateAllAssetsCurrentValue(volumeList);

        return valueAllVolume;
    };

    calculateAllAssetsCurrentValue = async (assetList: { tokenId: string; value: number }[]) => {
        let total = 0;
        const keys = Object.keys(assetList);
        const assetPromises = keys.map(async (token) => {
            const assetKey = ASSETS_BIMAP.getByValue(assetList[token].tokenId);
            const { price, decimals } = await this.pricesAndBalanceService.getAssetPrice(assetKey!, 'USDT');
            return ((price / decimals) * assetList[token].value) / TOKEN_INFO[assetKey!].decimals;
        });

        const assetValues = await Promise.all(assetPromises);
        total = assetValues.reduce((acc, value) => acc + value, 0);

        return total;
    };
}

export default CommonAMMPoolService;
