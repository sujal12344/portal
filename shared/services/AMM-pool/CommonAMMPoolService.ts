/* eslint-disable @typescript-eslint/no-explicit-any */
import { ASSET } from '$shared/constants';
import { ASSETS_BIMAP, getAddress, getAssetID } from '$shared/domain/constants';
import { AssetDetails } from '$shared/types';
import { IDappAddress } from '$shared/types/burnedEggs';
import { getEnv, urlString } from '$shared/utils';
import { BurnedAmmPool } from '../burn/data-types';
import type CommonHelperService from '../helper';
import type CommonPricesAndBalanceService from '../prices-and-balance';
import { TOKEN_INFO } from '../prices-and-balance/CommonPrices&BalanceService';
import { Balance } from './types';

abstract class CommonAMMPoolService {
    protected abstract helperService: CommonHelperService;
    protected abstract pricesAndBalanceService: CommonPricesAndBalanceService;
    protected abstract API_URL: string;
    private eggCachedPrice: number = 0;
    private eggUpdatedTimestamp: number = 0;
    private readonly EGG_PRICE_TTL_MS = 60_000;

    getAvailableAssets = async (amm: string): Promise<string[]> => {
        const { data: staticTokenIds } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, {
                key: ['static_tokenIds'],
            }),
            false,
        );
        const { value } = staticTokenIds[0];
        return value.split(',');
    };

    getState = async (address): Promise<Array<{ key: string; value: any }>> => {
        const responses = await this.helperService.fetchData(urlString(`addresses/data/${address}`), false);
        return responses.data;
    };

    getBlockchainBalances = async (address): Promise<Array<{ key: string; value: any }>> => {
        const response = await this.helperService.fetchData(urlString(`assets/balance/${address}`), false);
        return response?.data?.balances;
    };

    getEggPrice = async (): Promise<number> => {
        const now = Date.now();
        const isDataFetching = now - this.eggUpdatedTimestamp < this.EGG_PRICE_TTL_MS / 10; // fetching interval
        const isValidCache = this.eggCachedPrice !== 0 && now - this.eggUpdatedTimestamp < this.EGG_PRICE_TTL_MS;

        if (isDataFetching || isValidCache) {
            return this.eggCachedPrice;
        }

        this.eggUpdatedTimestamp = now;
        const { decimals, price } = await this.pricesAndBalanceService.getAssetPrice('EGG');
        const normalizedPrice = price / decimals;

        this.eggCachedPrice = normalizedPrice;

        return normalizedPrice;
    };

    getCalculatePrice = async (
        assetId: string,
        eggWeight: number,
        amountEgg: number,
        shareOtherAsset: number,
        otherAssetAmount: number,
        eggDecimals: number,
        otherAssetDecimals: number,
    ) => {
        //EVERY POOL HAS EGG, SO BASED ON EGG WE CAN CALCULATE THE PRICE OF OTHER ASSET
        const eggPrice = await this.getEggPrice();
        const EGG_ASSET_ID = getAssetID('EGG');
        if (assetId == EGG_ASSET_ID) {
            return eggPrice;
        }
        const calculateEggShare = (amountEgg / Math.pow(10, eggDecimals)) * eggPrice;
        const calculatePrice1Procent = calculateEggShare / eggWeight;
        const calculateValueOtherAsset = calculatePrice1Procent * shareOtherAsset;
        const price = (calculateValueOtherAsset / otherAssetAmount) * Math.pow(10, otherAssetDecimals);
        return price;
    };

    getBalances = async (
        globalBalances,
        tokenWeights: Array<{ key: string; value: any; address?: string }>,
        detailsAssets: AssetDetails[],
    ): Promise<Balance[]> => {
        const EGG_ASSET_ID = getAssetID('EGG');
        const eggBalanceEntry = globalBalances.find(({ key }) => key === 'global_' + EGG_ASSET_ID + '_balance');
        const eggBalance = eggBalanceEntry?.value ?? 0;
        const eggWeight = tokenWeights.find(({ key }) => key === 'static_' + EGG_ASSET_ID + '_weight')?.value ?? 0;
        const eggDecimals = detailsAssets.find((asset) => asset.assetId === EGG_ASSET_ID)?.decimals ?? 8;
        return await Promise.all(
            globalBalances.map(async ({ key, value, address }, index) => {
                const assetId = key.split('_')[1];
                const assetKey = ASSETS_BIMAP.getByValue(assetId)!;
                const weight = tokenWeights.find(({ key }) => key === `static_${assetId}_weight`)?.value;
                const decimal = detailsAssets.find((asset) => asset.assetId === assetId)?.decimals ?? 0;
                const decimals = Math.pow(10, decimal);

                let usdPrice = 0;
                try {
                    usdPrice = await this.pricesAndBalanceService.getAssetToDollarPrice(assetKey);
                } catch (e) {
                    const errorMessage = e instanceof Error ? e.message : String(e);
                    console.error(`[AMM] Failed to fetch price for ${assetKey} (${assetId}):`, errorMessage);
                }

                if ((!usdPrice || usdPrice <= 0) && eggBalance > 0 && eggWeight > 0 && weight && value) {
                    try {
                        const derivedPrice = await this.getCalculatePrice(
                            assetId,
                            eggWeight,
                            eggBalance,
                            weight,
                            value,
                            eggDecimals,
                            decimal,
                        );
                        if (!Number.isNaN(derivedPrice) && derivedPrice > 0) {
                            usdPrice = derivedPrice;
                        }
                    } catch (e) {
                        const errorMessage = e instanceof Error ? e.message : String(e);
                        console.error(`[AMM] Failed to derive pool price for ${assetKey} (${assetId}):`, errorMessage);
                    }
                }

                return {
                    title: TOKEN_INFO[assetKey].title,
                    cover: TOKEN_INFO[assetKey].cover,
                    weight,
                    balance: value / decimals,
                    value: (value / decimals) * usdPrice,
                    price: usdPrice,
                    assetId,
                    assetKey,
                    decimals,
                    tokenValue: value,
                    index: value / globalBalances[0].value,
                    address,
                };
            }),
        );
    };

    getAssetToAssetPrice = async (fromAssetId: string, toAssetId: string, amm: string): Promise<number> => {
        if (fromAssetId === toAssetId) {
            return Promise.resolve(1);
        }

        const { data: globalBalances } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, {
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

    getPoolDailyRevenue = async (amm: string, tokenWeights, globalBalances) => {
        const daysPassed = this.helperService.getDaysPassed(await this.getPoolDailyStartTimer(amm));
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, { matches: `reveneu_day_.*_${daysPassed}` }),
            false,
        );
        if (data === undefined) {
            return 0;
        }
        const revenueList = this.getAssetIdToken(data);
        const valueAllRevenue = await this.calculateAllAssetsCurrentValue(revenueList, tokenWeights, globalBalances);
        return valueAllRevenue;
    };

    getPoolDailyStartTimer = async (amm: string) => {
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, { matches: `static_startTsMs` }),
            false,
        );
        return data[0].value;
    };

    getPoolAnnualVolume = async (amm: string, tokenWeights, globalBalances) => {
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, { matches: `volume_day_.*_.*` }),
            false,
        );
        const poolStartTsMs = await this.getPoolDailyStartTimer(amm);

        // Helper function to format month label
        const formatMonthLabel = (yearMonth: string) => {
            const year = yearMonth.slice(0, 4);
            const month = yearMonth.slice(4, 6);
            const date = new Date(Number(year), Number(month) - 1);
            const monthName = date.toLocaleString('default', { month: 'short' });
            const cleanMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1).replace('.', '');
            return `${cleanMonth}/${year}`;
        };

        // Helper function to parse volume data
        const parseVolumeData = (item: any) => {
            if (!item.key) return null;
            const parts = item.key.split('_');
            if (parts.length < 4) return null;

            const tokenId = parts[2];
            const dayNumber = parseInt(parts[3], 10);
            if (isNaN(dayNumber)) return null;

            const dayDate = new Date(Number(poolStartTsMs) + dayNumber * 24 * 60 * 60 * 1000);
            return { date: dayDate, tokenId, value: Number(item.value) || 0 };
        };

        // Get date range (12 months from today)
        const today = new Date();
        const twelveMonthsAgo = new Date(today);
        twelveMonthsAgo.setMonth(today.getMonth() - 11);

        // Parse and filter volume data
        const volumeData = data
            .map(parseVolumeData)
            .filter((item) => item && item.date >= twelveMonthsAgo && item.date <= today);

        // Group by month
        const monthlyData = new Map<string, Map<string, number>>();

        volumeData.forEach(({ date, tokenId, value }) => {
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const yearMonth = `${year}${month}`;

            if (!monthlyData.has(yearMonth)) {
                monthlyData.set(yearMonth, new Map());
            }

            const monthTokens = monthlyData.get(yearMonth)!;
            monthTokens.set(tokenId, (monthTokens.get(tokenId) || 0) + value);
        });

        // Generate all 12 months with data
        const result: [string, number][] = [];
        for (let i = 11; i >= 0; i--) {
            const date = new Date(today);
            date.setMonth(today.getMonth() - i);
            const year = date.getFullYear();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const yearMonth = `${year}${month}`;
            const label = formatMonthLabel(yearMonth);

            const monthTokens = monthlyData.get(yearMonth) || new Map();
            const volumeList = Array.from(monthTokens.entries()).map(([tokenId, value]) => ({
                tokenId,
                value,
            }));

            const filteredVolumeList = volumeList.filter((item) =>
                globalBalances.find((b) => b.key === `global_${item.tokenId}_balance`),
            );

            const volume = await this.calculateAllAssetsCurrentValue(filteredVolumeList, tokenWeights, globalBalances);

            result.push([label, isNaN(volume) ? 0 : parseFloat(volume.toFixed(2))]);
        }

        return result;
    };

    getPoolMonthlyVolume = async (amm: string, tokenWeights, globalBalances) => {
        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, { matches: `volume_day_.*_.*` }),
            false,
        );
        const poolStartTsMs = await this.getPoolDailyStartTimer(amm);

        // Helper function to format date label
        const formatDateLabel = (date: Date) => {
            const monthName = date.toLocaleString('default', { month: 'short' });
            const cleanMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1).replace('.', '');
            const day = date.getDate().toString().padStart(2, '0');
            return `${cleanMonth}/${day}`;
        };

        // Helper function to parse volume data
        const parseVolumeData = (item: any) => {
            if (!item.key) return null;
            const parts = item.key.split('_');
            if (parts.length < 4) return null;

            const tokenId = parts[2];
            const dayNumber = parseInt(parts[3], 10);
            if (isNaN(dayNumber)) return null;

            const dayDate = new Date(Number(poolStartTsMs) + dayNumber * 24 * 60 * 60 * 1000);
            return { date: dayDate, tokenId, value: Number(item.value) || 0 };
        };

        // Get date range (30 days from today)
        const today = new Date();
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(today.getDate() - 29);

        // Parse and filter volume data
        const volumeData = data
            .map(parseVolumeData)
            .filter((item) => item && item.date >= thirtyDaysAgo && item.date <= today);

        // Group by day
        const groupedByDay = new Map<string, { label: string; tokens: { tokenId: string; value: number }[] }>();

        volumeData.forEach(({ date, tokenId, value }) => {
            const iso = date.toISOString().slice(0, 10);
            const label = formatDateLabel(date);

            if (!groupedByDay.has(iso)) {
                groupedByDay.set(iso, { label, tokens: [] });
            }
            groupedByDay.get(iso)!.tokens.push({ tokenId, value });
        });

        // Generate all 30 days with data
        const result: [string, number][] = [];
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(today.getDate() - i);
            const iso = date.toISOString().slice(0, 10);
            const label = formatDateLabel(date);
            const dayData = groupedByDay.get(iso) || { label, tokens: [] };

            const filteredTokens = dayData.tokens.filter((item) =>
                globalBalances.find((b) => b.key === `global_${item.tokenId}_balance`),
            );

            const volume = await this.calculateAllAssetsCurrentValue(filteredTokens, tokenWeights, globalBalances);

            result.push([label, isNaN(volume) ? 0 : parseFloat(volume.toFixed(2))]);
        }

        return result;
    };

    getPoolDailyVolume = async (amm: string, tokenWeights, globalBalances) => {
        const daysPassed = this.helperService.getDaysPassed(await this.getPoolDailyStartTimer(amm));

        const { data } = await this.helperService.fetchData(
            urlString(`addresses/data/${amm}`, { matches: `volume_day_.*_${daysPassed}` }),
            false,
        );
        if (data === undefined) {
            return 0;
        }
        const volumeList = this.getAssetIdToken(data);

        // Calculate USD value for each asset in volumeList
        let totalUSD = 0;
        let hasValidPrices = false;

        for (const { tokenId, value } of volumeList) {
            let usdPrice = 0;
            try {
                const assetKey = ASSETS_BIMAP.getByValue(tokenId);
                if (!assetKey) {
                    console.warn(`[AMM] No asset key found for tokenId: ${tokenId}`);
                    continue;
                }

                usdPrice = await this.pricesAndBalanceService.getAssetToDollarPrice(assetKey);
                if (usdPrice > 0) {
                    hasValidPrices = true;
                    totalUSD += (value / 1e8) * usdPrice;
                }
            } catch (e) {
                const errorMessage = e instanceof Error ? e.message : String(e);
                console.error(`[AMM] Error fetching price for token ${tokenId}:`, errorMessage);
            }
        }

        return hasValidPrices ? totalUSD : 0;
    };

    calculateAllAssetsCurrentValue = async (
        assetList: { tokenId: string; value: number }[],
        tokenWeights: Array<{ key: string; value: any; address?: string }>,
        globalBalances,
    ) => {
        const EGG_ASSET_ID = getAssetID('EGG');
        const eggBalance = globalBalances.find(({ key }) => key === 'global_' + EGG_ASSET_ID + '_balance')?.value;
        const eggWeight = tokenWeights.find(({ key }) => key === 'static_' + EGG_ASSET_ID + '_weight')?.value;

        let total = 0;
        const keys = Object.keys(assetList);
        const assetPromises = keys.map(async (token) => {
            const price = await this.getCalculatePrice(
                assetList[token].tokenId,
                eggWeight,
                eggBalance,
                tokenWeights.find(({ key }) => key === `static_${assetList[token].tokenId}_weight`)?.value,
                globalBalances.find(({ key }) => key === 'global_' + assetList[token].tokenId + '_balance')?.value,
                8,
                8,
            );
            return price * (assetList[token].value / Math.pow(10, 8));
        });

        const assetValues = await Promise.all(assetPromises);
        total = assetValues.reduce((acc, value) => acc + value, 0);

        return total;
    };

    fetchAmmPool = async (): Promise<IDappAddress[]> => {
        const contractsData = await this.helperService.fetchContractDataByMatch<BurnedAmmPool>(
            getAddress('CF_AMM_DAPP'),
            `global_.*_burned`,
            { avoidCache: true },
        );
        const burnedAmmPoolList = contractsData.map((contractData) => {
            const value = Number((contractData.value / 1e8).toFixed(2));
            const key = this.getAssetNameByKey(contractData.key.split('_')[1]);
            return { key, value };
        });

        return burnedAmmPoolList;
    };

    private getAssetNameByKey(key: string): string {
        const envAssets = ASSET[getEnv().toUpperCase()];
        let name = Object.keys(envAssets).find((envAssetKey) => envAssets[envAssetKey] === key);
        if (!name) return key;
        name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
        return name;
    }
}

export default CommonAMMPoolService;
