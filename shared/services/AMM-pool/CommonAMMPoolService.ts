import { Assets } from '$shared/constants';
import { ASSETS_BIMAP, getAddress } from '$shared/domain/constants';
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

        return fromAssetBalance / toAssetBalance;
    };
}

export default CommonAMMPoolService;
