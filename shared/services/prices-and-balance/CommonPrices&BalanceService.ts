import { AnimalType } from '$shared/types/animals';
import { ASSET, Assets } from '../../constants';
import { ASSETS_BIMAP, getAddress, getAssetID } from '../../domain/constants';
import DECIMALS from '../../domain/decimals';
import { isAddress } from '../../domain/guards';
import type { DuxplorerCollectiveStat, IAssetBalances, ICollectiveFarmTokenPrice } from '../../types';
import { int, roundUp, subtractPercent, urlString } from '../../utils';
import type CommonAccountBoosterService from '../account-boosters';
import type CommonArtefactService from '../artefact';
import type CommonCollectiveFarmService from '../collective-farm';
import type CommonCouponsService from '../coupons';
import type CommonHelperService from '../helper';
import type CommonIncubatorService from '../incubator';
import { log } from '../log';
import type { CollectiveFarmBalance, CommonCollectiveFarms, Estimated, TokenBalance, TokenInfo } from './types';
import {
    collectiveFarmMapper,
    getCollectiveFarmBalance,
    getCollectiveFarmDuxplorerInfo,
    getShareAssetPrice,
} from './utils';

const PUZZLE_POOLS = getAddress('PUZZLE_POOLS');

const XTN_ASSET_ID = getAssetID('XTN');
const EGG_ASSET_ID = getAssetID('EGG');
const SPICE_ASSET_ID = getAssetID('SPICE');
const OLD_EGG_ASSET_ID = getAssetID('OLD_EGG');
const STOLEN_EGG_ASSET_ID = getAssetID('STOLEN_EGG');
const BTC_ASSET_ID = getAssetID('BTC');
const ETH_ASSET_ID = getAssetID('ETH');
const PETE_ASSET_ID = getAssetID('PETE');
const STREET_ASSET_ID = getAssetID('STREET');
const FOMO_ASSET_ID = getAssetID('FOMO');
const KOLKHOZ_ASSET_ID = getAssetID('KOLKHOZ');
const TURTLE_ASSET_ID = getAssetID('TURTLE');
const LATAM_ASSET_ID = getAssetID('LATAM');
const EGGPOINT_ASSET_ID = getAssetID('EGGPOINT');
const DUXPLORER_ASSET_ID = getAssetID('DUXPLORER');
const PUZZLE_ASSET_ID = getAssetID('PUZZLE');
const UNIT0_ASSET_ID = getAssetID('UNIT0');
const TRANSITUM_ASSET_ID = getAssetID('TRANSITUM');
const TN_ASSET_ID = getAssetID('TN');

export const TOKEN_INFO: Record<Exclude<keyof Assets, 'USDT'>, TokenInfo> = {
    WAVES: {
        assetId: null,
        decimals: DECIMALS.WAVES,
        title: 'WAVES',
        cover: '/static/img/token/waves.svg',
    },
    OLD_EGG: {
        assetId: OLD_EGG_ASSET_ID,
        decimals: DECIMALS.OLD_EGG,
        title: 'OLD_EGG',
        cover: '/static/img/token/egg.svg',
    },
    STOLEN_EGG: {
        assetId: STOLEN_EGG_ASSET_ID,
        decimals: DECIMALS.OLD_EGG,
        title: 'STOLEN_EGG',
        cover: '/static/img/token/egg.svg',
    },
    XTN: {
        assetId: XTN_ASSET_ID,
        decimals: DECIMALS.XTN,
        title: 'XTN',
        cover: '/static/img/token/xtn.svg',
    },
    ETH: {
        assetId: ETH_ASSET_ID,
        decimals: DECIMALS.ETH,
        title: 'ETH',
        cover: '/static/img/token/eth.svg',
    },
    BTC: {
        assetId: BTC_ASSET_ID,
        decimals: DECIMALS.BTC,
        title: 'BTC',
        cover: '/static/img/token/btc.svg',
    },
    SPICE: {
        assetId: SPICE_ASSET_ID,
        decimals: DECIMALS.SPICE,
        title: 'SPICE',
        cover: '/static/img/token/spice.svg',
    },
    PETE: {
        assetId: PETE_ASSET_ID,
        decimals: DECIMALS.PETE,
        title: 'PETE',
        cover: '/static/img/token/pete.png',
    },
    STREET: {
        assetId: STREET_ASSET_ID,
        decimals: DECIMALS.STREET,
        title: 'STREET',
        cover: '/static/img/token/waves.svg',
    },
    FOMO: {
        assetId: FOMO_ASSET_ID,
        decimals: DECIMALS.FOMO,
        title: 'FOMO',
        cover: '/static/img/token/waves.svg',
    },
    KOLKHOZ: {
        assetId: KOLKHOZ_ASSET_ID,
        decimals: DECIMALS.KOLKHOZ,
        title: 'KOLKHOZ',
        cover: '/static/img/token/waves.svg',
    },
    TURTLE: {
        assetId: TURTLE_ASSET_ID,
        decimals: DECIMALS.TURTLE,
        title: 'TURTLE',
        cover: '/static/img/token/waves.svg',
    },
    LATAM: {
        assetId: LATAM_ASSET_ID,
        decimals: DECIMALS.LATAM,
        title: 'LATAM',
        cover: '/static/img/token/waves.svg',
    },
    EGGPOINT: {
        assetId: EGGPOINT_ASSET_ID,
        decimals: DECIMALS.EGGPOINT,
        title: 'EGGPOINT',
        cover: '/static/img/token/waves.svg',
    },
    DUXPLORER: {
        assetId: DUXPLORER_ASSET_ID,
        decimals: DECIMALS.DUXPLORER,
        title: 'DUXPLORER',
        cover: '/static/img/token/waves.svg',
    },
    EGG: {
        assetId: EGG_ASSET_ID,
        decimals: DECIMALS.EGG,
        title: 'EGG',
        cover: '/static/img/token/egg.svg',
    },
    PUZZLE: {
        assetId: PUZZLE_ASSET_ID,
        decimals: DECIMALS.PUZZLE,
        title: 'PUZZLE',
        cover: '/static/img/token/puzzle.png',
    },
    UNIT0: {
        assetId: UNIT0_ASSET_ID,
        decimals: DECIMALS.UNIT0,
        title: 'UNIT0',
        cover: '/static/img/token/unit0.png',
    },
    TRANSITUM: {
        assetId: TRANSITUM_ASSET_ID,
        decimals: DECIMALS.TRANSITUM,
        title: 'TRANSITUM',
        cover: '/static/img/token/transitum.png',
    },
    TN: {
        assetId: TN_ASSET_ID,
        decimals: DECIMALS.TRANSITUM,
        title: 'TN',
        cover: '/static/img/token/TN.png',
    },
};

const createTokenBalance =
    (token) =>
    (balance, price = 0) => ({
        ...TOKEN_INFO[token],
        balance: balance / DECIMALS[token],
        price,
    });

const TOKEN_BALANCE: Record<Exclude<keyof Assets, 'USDT'>, (balance: integer, price?: number) => TokenBalance> = {
    WAVES: createTokenBalance('WAVES'),
    EGG: createTokenBalance('EGG'),
    OLD_EGG: createTokenBalance('OLD_EGG'),
    STOLEN_EGG: createTokenBalance('STOLEN_EGG'),
    XTN: createTokenBalance('XTN'),
    ETH: createTokenBalance('ETH'),
    BTC: createTokenBalance('BTC'),
    SPICE: createTokenBalance('SPICE'),
    PETE: createTokenBalance('PETE'),
    STREET: createTokenBalance('STREET'),
    FOMO: createTokenBalance('FOMO'),
    KOLKHOZ: createTokenBalance('KOLKHOZ'),
    TURTLE: createTokenBalance('TURTLE'),
    LATAM: createTokenBalance('LATAM'),
    EGGPOINT: createTokenBalance('EGGPOINT'),
    DUXPLORER: createTokenBalance('DUXPLORER'),
    PUZZLE: createTokenBalance('PUZZLE'),
    UNIT0: createTokenBalance('UNIT0'),
    TRANSITUM: createTokenBalance('TRANSITUM'),
    TN: createTokenBalance('TN'),
};

abstract class CommonPricesBalanceService {
    protected abstract helperService: CommonHelperService;
    protected abstract collectiveFarmService: CommonCollectiveFarmService;
    protected abstract artefactService: CommonArtefactService;
    protected abstract accountBoosterService: CommonAccountBoosterService;
    protected abstract incubatorService: CommonIncubatorService;
    protected abstract couponsService: CommonCouponsService;
    protected abstract BACKEND_SWOPFI_URL: string;
    protected abstract ROUTING_SWOPFI_URL: string;
    protected abstract DUXPLORER_URL: string;
    protected abstract API_URL: string;

    poolData: any = {};
    data = new Map<any, any>();

    PERCH_PRICE: eggint = int(1e8);
    BEACH_PRICE: eggint = int(2e8);
    MUTARIUM_PRICE: eggint = int(4e8);
    MANTLE_PRICE: eggint = int(1e8);

    getTokenDetail = (asset: keyof Assets) => TOKEN_BALANCE[asset];
    /**
     * Returns the balance of an asset
     * @param {string} address
     * @return Promise<IAssetBalances[]>
     */
    getAssetBalances = async (address: string): Promise<IAssetBalances[]> => {
        const { NODE_URL, http } = this.helperService;
        return http
            .get(`${NODE_URL}/assets/balance/${address}`)
            .then((result) => result.data.balances)
            .catch((error) => {
                return 0;
            });
    };

    getPuzzleAssetPrices = async (): Promise<ICollectiveFarmTokenPrice[]> => {
        const { fetchData } = this.helperService;
        let allAssets: ICollectiveFarmTokenPrice[] = [];

        try {
            for (const pool of PUZZLE_POOLS) {
                const { data: staticState } = await fetchData(`addresses/data/${pool}?matches=static_.*?`);
                const assets = staticState
                    .filter((kv) => kv.key.indexOf('static_') !== -1 && kv.key.indexOf('_weight') !== -1)
                    .map((kv) => {
                        const assetId = kv.key.split('_')[1];
                        return {
                            pool,
                            weight: kv.value,
                            assetId,
                            price: 0,
                        };
                    });

                for (const asset of assets) {
                    try {
                        const { price, decimals } = await this.getAssetPrice(
                            this.getAssetNameFromId(asset.assetId) || 'WAVES',
                        );
                        asset.price = price / decimals;
                    } catch {
                        asset.price = 1;
                    }
                }

                allAssets = allAssets.concat(assets);
            }
        } catch (error: any) {
            return [];
        }

        return allAssets;
    };

    // Helper method to map asset IDs back to asset names for oracle lookup
    private getAssetNameFromId = (assetId: string): keyof Assets | null => {
        // Reverse mapping from asset ID to name for common farm assets
        const idToAssetMap: Record<string, keyof Assets> = {
            [XTN_ASSET_ID]: 'XTN',
            [EGG_ASSET_ID]: 'EGG',
            [SPICE_ASSET_ID]: 'SPICE',
            [PETE_ASSET_ID]: 'PETE',
            [ETH_ASSET_ID]: 'ETH',
            [BTC_ASSET_ID]: 'BTC',
        };

        return idToAssetMap[assetId] || null;
    };

    async getAssetPrice(ofAssetName: keyof Assets, inAssetName?: keyof Assets) {
        let price = 0;
        let decimals = 1;
        let error: string | null = null;

        // Primary method: Use our own pool mathematics
        if (ofAssetName !== 'EGG') {
            const poolResult = await this.calculatePriceFromPools(ofAssetName);
            if (poolResult.price > 0) {
                console.log('poolResult', poolResult);
                return poolResult;
            }
            error = poolResult.error;
        }

        // Fallback: Use external sources Wavescap for EGG or when pool calculation fails
        try {
            const wavescapResp = await this.helperService.http.get(
                'https://wavescap.com/api/assets.json?v=0.5693390297074556',
            );

            if (!wavescapResp?.data) {
                throw new Error('Invalid response from Wavescap');
            }

            const assetsArr = Array.isArray(wavescapResp.data) ? wavescapResp.data : Object.values(wavescapResp.data);
            const assetInfo = assetsArr.find((a) => a.shortcode === ofAssetName);

            if (assetInfo && assetInfo.data && assetInfo.data.lastPrice_usd) {
                price = assetInfo.data['lastPrice_usdt-ppt'];
                decimals = 1;
                error = null;
            } else {
                throw new Error(`Asset ${ofAssetName} not found in Wavescap data`);
            }
        } catch (wavescapErr: any) {
            const fallbackPrices = {
                EGG: 0.0,
                WAVES: 0.0,
                XTN: 0.0,
                SPICE: 0.0,
                PETE: 0.0,
                BTC: 0.0,
                ETH: 0.0,
            };

            price = fallbackPrices[ofAssetName] || 0;
            decimals = 1;
            error = price > 0 ? `Using fallback price for ${ofAssetName}` : `No price available for ${ofAssetName}`;
        }

        return { price, decimals, error };
    }

    /**
     * Calculates asset price using internal pool mathematics.
     */
    private async calculatePriceFromPools(
        ofAssetName: keyof Assets,
    ): Promise<{ price: number; decimals: number; error: string | null }> {
        try {
            const eggPrice = await this.getEggPriceFromExternal();
            if (eggPrice === 0) {
                throw new Error('Cannot calculate without EGG base price');
            }

            const assetId = ASSET['PRODUCTION'][ofAssetName];
            if (!assetId) {
                throw new Error(`Asset ID not found for ${ofAssetName}`);
            }

            // Find a pool that contains both EGG and the target asset
            const targetPool = await this.findPoolWithAssets(['EGG', ofAssetName]);
            if (!targetPool) {
                throw new Error(`No pool found containing both EGG and ${ofAssetName}`);
            }

            const poolState = await this.helperService.fetchData(`addresses/data/${targetPool}`, false);
            const poolData = poolState.data;

            // Extract balances
            const eggAssetId = ASSET['PRODUCTION']['EGG'];
            const eggBalance = poolData.find((kv) => kv.key === `global_${eggAssetId}_balance`)?.value || 0;
            const assetBalance = poolData.find((kv) => kv.key === `global_${assetId}_balance`)?.value || 0;
            const eggWeight = poolData.find((kv) => kv.key === `static_${eggAssetId}_weight`)?.value || 0;
            const assetWeight = poolData.find((kv) => kv.key === `static_${assetId}_weight`)?.value || 0;

            if (eggBalance === 0 || assetBalance === 0 || eggWeight === 0 || assetWeight === 0) {
                throw new Error(`Invalid pool data for ${ofAssetName}`);
            }

            // Calculate price using pool math
            const eggDecimals = DECIMALS.EGG;
            const assetDecimals = DECIMALS[ofAssetName] || 1e8;

            const normalizedEggBalance = eggBalance / Math.pow(10, eggDecimals);
            const normalizedAssetBalance = assetBalance / Math.pow(10, assetDecimals);

            const eggValueInPool = normalizedEggBalance * eggPrice;
            const weightRatio = assetWeight / eggWeight;
            const assetValueInPool = eggValueInPool * weightRatio;
            const calculatedPrice = assetValueInPool / normalizedAssetBalance;

            return { price: calculatedPrice, decimals: 1, error: null };
        } catch (poolErr: any) {
            return { price: 0, decimals: 1, error: `Pool calculation failed: ${poolErr.message}` };
        }
    }

    /**
     * Find a pool that contains the specified assets
     */
    private async findPoolWithAssets(assetNames: string[]): Promise<string | null> {
        const knownPools = PUZZLE_POOLS;

        for (const poolAddress of knownPools) {
            try {
                const availableAssets = await this.getPoolAssets(poolAddress);
                const hasAllAssets = assetNames.every((assetName) =>
                    availableAssets.includes(ASSET['PRODUCTION'][assetName]),
                );

                if (hasAllAssets) {
                    return poolAddress;
                }
            } catch (error) {
                continue;
            }
        }
        return null;
    }

    /**
     * Get assets available in a specific pool
     */
    private async getPoolAssets(poolAddress: string): Promise<string[]> {
        try {
            const { data: staticTokenIds } = await this.helperService.fetchData(
                `addresses/data/${poolAddress}?key=static_tokenIds`,
                false,
            );
            return staticTokenIds[0]?.value?.split(',') || [];
        } catch (error) {
            return [];
        }
    }

    /**
     * Get EGG price from external source (Wavescap) - this is our base price
     */
    private async getEggPriceFromExternal(): Promise<number> {
        try {
            const wavescapResp = await this.helperService.http.get(
                'https://wavescap.com/api/assets.json?v=0.5693390297074556',
            );
            const assetsArr = Array.isArray(wavescapResp.data) ? wavescapResp.data : Object.values(wavescapResp.data);
            const eggInfo = assetsArr.find((a) => a.shortcode === 'EGG');

            if (eggInfo && eggInfo.data && eggInfo.data.lastPrice_usd) {
                return eggInfo.data['lastPrice_usdt-ppt'];
            }
            return 0.01; // Fallback EGG price
        } catch (error) {
            // Fallback EGG price
            return 0.01;
        }
    }

    /**
     * Returns the price of the egg price in dollars
     * @return Promise<number>
     */
    getEggPrice = async () => {
        const { decimals, price, error } = await this.getAssetPrice('EGG');
        return price / decimals;
    };
    /**
     * Returns the price of the waves price in dollars
     * @return Promise<number>
     */
    getWavesPrice = async () => {
        const { decimals, price } = await this.getAssetPrice('WAVES');
        return price / decimals;
    };

    getAssetToAssetPrice = (amount: number, fromAssetId: string, toAssetId: string): Promise<number> => {
        const { http } = this.helperService;

        if (fromAssetId === toAssetId) {
            return Promise.resolve(1);
        }

        return http
            .get<Estimated>(
                urlString(`${this.ROUTING_SWOPFI_URL}/v1/estimated`, {
                    amount_to: Math.round(amount * DECIMALS.EGG),
                    from: fromAssetId,
                    to: toAssetId,
                    slippage_tolerance: 0.1,
                }),
            )
            .then((result) => {
                if (typeof result.data.fromAmount !== 'number' && result.data.fromAmount.length) {
                    const sortByAmount = result.data.fromAmount.sort((a, b) => a.amount - b.amount);
                    const [cheapest] = sortByAmount;

                    const rate = cheapest.price.find(({ type }) => type === 'to-from')?.amount ?? 0;

                    return rate / DECIMALS[ASSETS_BIMAP.getByValue(fromAssetId) ?? 'WAVES'];
                }

                return 0;
            })
            .catch(() => 0);
    };

    getEggToAssetPrice = (amount: number, fromAssetId: string) =>
        this.getAssetToAssetPrice(amount, fromAssetId, ASSET.PRODUCTION.EGG);
    getAssetToDollarPrice = async (toAsset: keyof Assets) => {
        const { decimals, price } = await this.getAssetPrice(toAsset);
        return price / decimals;
    };

    getMonthlySalesUsd = async (): Promise<number> => {
        const { http } = this.helperService;
        let {
            data: { auctionData: auctionJson = [] },
        } = await http.get<{
            auctionData: Array<{
                eggSell: boolean;
                amount: number;
                timestamp: number;
            }>;
        }>(`${this.DUXPLORER_URL}/auction/json`);
        // if date in this month
        const dateNow = new Date();
        const time30DaysAgo = dateNow.getTime() - 30 * 24 * 60 * 60 * 1000;
        auctionJson = auctionJson.filter((aj) => aj.timestamp > time30DaysAgo);
        const eggPrice = await this.getEggPrice();
        const wavesPrice = await this.getWavesPrice();

        return auctionJson.reduce((acc, aj) => {
            const amount = aj.eggSell ? (aj.amount / 1e8) * eggPrice : (aj.amount / 1e8) * wavesPrice;
            return acc + amount;
        }, 0);
    };
    /**
     * Returns the balance of an asset
     * @param {string} assetId
     * @param {string} address
     * @return Promise<{ data: { address: string, assetId: string, balance: number } }>
     */
    getAssetBalance = async (assetId: string, address: string): Promise<integer> => {
        if (!isAddress(address)) {
            return int(0);
        }

        if (assetId === 'WAVES') {
            const {
                data: { available },
            } = await this.helperService.http.get<{
                address: string;
                regular: wavesint;
                generating: wavesint;
                available: wavesint;
                effective: wavesint;
            }>(`${this.helperService.NODE_URL}/addresses/balance/details/${address}`);

            return available;
        }

        const {
            data: { balance },
        } = await this.helperService.http.get<{
            address: addressId;
            assetId: assetId;
            balance: integer;
        }>(`${this.helperService.NODE_URL}/assets/balance/${address}/${assetId}`);

        return balance;
    };
    getAssetBalanceNumber =
        (assetId: assetId) =>
        async (address: addressId): Promise<integer> =>
            this.getAssetBalance(assetId, address);

    getWavesBalance = this.getAssetBalanceNumber('WAVES');

    getEggsBalance = this.getAssetBalanceNumber(EGG_ASSET_ID);

    getSpicesBalance = this.getAssetBalanceNumber(SPICE_ASSET_ID);

    getPeteBalance = this.getAssetBalanceNumber(PETE_ASSET_ID);

    getPuzzleBalance = this.getAssetBalanceNumber(PUZZLE_ASSET_ID);

    getXTNBalance = this.getAssetBalanceNumber(XTN_ASSET_ID);

    getDuxplorerCollectiveJsonData = async (): Promise<DuxplorerCollectiveStat[]> =>
        (await this.helperService.http.get(`${this.DUXPLORER_URL}/collective2/json`)).data;

    getStakingContractParameter = async <T>({
        paramName,
        stakingContract,
        defaultValue,
    }: {
        paramName: string | string[];
        stakingContract: string | undefined;
        defaultValue: T;
    }): Promise<T> => {
        const { http, NODE_URL } = this.helperService;

        if (!stakingContract) {
            return defaultValue;
        }

        return http
            .get<Array<{ value: T }>>(urlString(`${NODE_URL}/addresses/data/${stakingContract}`, { key: paramName }))
            .then(({ data }) => data[0]?.value ?? defaultValue)
            .catch(() => defaultValue);
    };

    getUserStakingContractParameter = async <T>({
        paramName,
        stakingContract,
        userAddress,
        defaultValue,
    }: {
        paramName: 'claimed' | 'farm_staked' | 'lastCheck_interest';
        stakingContract: string | undefined;
        userAddress: string;
        defaultValue: T;
    }): Promise<T> => {
        return this.getStakingContractParameter({
            paramName: `${userAddress}_${paramName}`,
            stakingContract,
            defaultValue,
        });
    };

    getUserFarmStaked = (stakingContract: string, userAddress: string): Promise<number> =>
        this.getUserStakingContractParameter({
            paramName: 'farm_staked',
            stakingContract,
            userAddress,
            defaultValue: 0,
        });

    getUserTotalClaimed = (stakingContract: string, userAddress: string): Promise<number> =>
        this.getUserStakingContractParameter({ paramName: 'claimed', stakingContract, userAddress, defaultValue: 0 });

    getUserLastCheckInterest = (stakingContract: string, userAddress: string): Promise<number> =>
        this.getUserStakingContractParameter({
            paramName: 'lastCheck_interest',
            stakingContract,
            userAddress,
            defaultValue: 0,
        });

    getCurrentInterest = (stakingContract: string): Promise<number> =>
        this.getStakingContractParameter({
            paramName: 'global_lastCheck_interest',
            stakingContract,
            defaultValue: 0,
        });

    getTokenBalance = async (asset: keyof Assets, address: addressId): Promise<TokenBalance> => {
        const [balance, usdPrice] = await Promise.all([
            this.getAssetBalance(getAssetID(asset), address),
            this.getAssetToDollarPrice(asset),
        ]);
        return TOKEN_BALANCE[asset](balance, usdPrice);
    };

    getTokenInfo = (asset: keyof Assets): TokenInfo => TOKEN_INFO[asset];

    getUserTokensBalance = async (address: string): Promise<TokenBalance[]> => {
        const keys: (keyof Assets)[] = Object.keys(TOKEN_BALANCE) as (keyof Assets)[];
        return Promise.all(
            keys.map((key) => {
                return this.getTokenBalance(key, address);
            }),
        );
    };

    getCommonCollectiveFarms = async (): Promise<CommonCollectiveFarms[]> => {
        const { getActiveCollectiveFarms } = this.collectiveFarmService;
        const [collectiveFarms, duxplorerCollectiveJson] = await Promise.all([
            getActiveCollectiveFarms(),
            this.getDuxplorerCollectiveJsonData(),
        ]);

        return collectiveFarms.map((farm) => {
            const json = duxplorerCollectiveJson.find((json) => json.owner === farm.contract);

            if (json) {
                return {
                    ...farm,
                    ...json,
                };
            }

            return farm;
        }) as CommonCollectiveFarms[];
    };

    getUserCollectiveFarmsBalance = async (userAddress: string): Promise<CollectiveFarmBalance[]> => {
        const { getActiveCollectiveFarms } = this.collectiveFarmService;
        const [collectiveFarms, balances, shareAssetPrices, duxplorerCollectiveJson] = await Promise.all([
            getActiveCollectiveFarms(),
            this.getAssetBalances(userAddress),
            this.getPuzzleAssetPrices(),
            this.getDuxplorerCollectiveJsonData(),
        ]);

        const farmParams: Array<[staked: number, claimed: number, lastCheckInterest: number, currentInterest: number]> =
            await Promise.all(
                collectiveFarms.map(({ stakingContract }) =>
                    Promise.all([
                        this.getUserFarmStaked(stakingContract, userAddress),
                        this.getUserTotalClaimed(stakingContract, userAddress),
                        this.getUserLastCheckInterest(stakingContract, userAddress),
                        this.getCurrentInterest(stakingContract),
                    ]),
                ),
            );

        return collectiveFarms
            .map((collectiveFarm, i) => {
                const [staked, claimed, lastCheckInterest, currentInterest] = farmParams[i];

                return collectiveFarmMapper(collectiveFarm, {
                    collectiveFarmBalance: getCollectiveFarmBalance(balances, collectiveFarm.shareAssetId),
                    shareAssetPrice: getShareAssetPrice(shareAssetPrices, collectiveFarm.shareAssetId),
                    duxplorerCollectiveJson: getCollectiveFarmDuxplorerInfo(
                        duxplorerCollectiveJson,
                        collectiveFarm.contract,
                    ),
                    staked,
                    claimed,
                    lastCheckInterest,
                    currentInterest,
                });
            })
            .sort((a, b) => (a.balance < b.balance ? 1 : -1));
    };

    getUserPageBalance = async (address: string): Promise<Array<TokenBalance | CollectiveFarmBalance>> => {
        const res = await Promise.all([
            this.getUserTokensBalance(address),
            this.getUserCollectiveFarmsBalance(address),
        ]);

        return res.flat();
    };

    getPerchDiscount = async (userAddress: addressId, isAvailable = true): Promise<number> => {
        const isMistletoeStaked = await this.accountBoosterService.isUserStakedItem(userAddress, 'ART-XMISTL');

        return isMistletoeStaked && isAvailable ? 10 : 0;
    };

    getPerchPriceForUser = async (userAddress: addressId, pricePerch, isAvailable?: boolean): Promise<eggint> => {
        const [discount, coupons] = await Promise.all([
            this.getPerchDiscount(userAddress, isAvailable),
            this.couponsService.fetchAvailableCoupons(userAddress),
        ]);

        const discountedPrice = roundUp(subtractPercent(pricePerch, discount));
        const result = this.couponsService.calculateDiscountedPrice(discountedPrice, coupons);
        return result;
    };

    getVPerchPriceForUser = async (userAddress: addressId, priceVPerch, isAvailable?: boolean): Promise<eggint> => {
        const [coupons] = await Promise.all([
            // this.getPerchDiscount(userAddress, isAvailable), //this is make no sense, this is perch not vPerch
            this.couponsService.fetchAvailableCoupons(userAddress),
        ]);

        const discountedPrice = roundUp(subtractPercent(priceVPerch, 0));
        const result = this.couponsService.calculateDiscountedPrice(discountedPrice, coupons);
        return result;
    };

    getBeachPriceForUser = async (userAddress: addressId, pricePerch): Promise<eggint> => {
        const [coupons] = await Promise.all([this.couponsService.fetchAvailableCoupons(userAddress)]);
        const discountedPrice = roundUp(subtractPercent(pricePerch, 0));
        const result = this.couponsService.calculateDiscountedPriceTurtles(discountedPrice, coupons);
        return result;
    };

    calculateDuckHatchPrice = (lastDuckPrice: eggint, availableCoupons: integer): integer => {
        return this.couponsService.calculateDiscountedPrice(int(lastDuckPrice + 2e6), availableCoupons);
    };

    calculatedDuckHatchSpentCoupons = (lastDuckPrice: eggint, availableCoupons: integer): integer => {
        return this.couponsService.calculateSpentCoupons(int(lastDuckPrice + 2e6), availableCoupons);
    };

    calculateTurtleHatchPrice = (lastTurtlePrice: eggint): integer => {
        return this.couponsService.calculateDiscountedPrice(int(lastTurtlePrice), int(0));
    };

    calculateAnimalHatchPrice = (lastanimalPrice: eggint): integer => {
        return this.couponsService.calculateDiscountedPrice(int(lastanimalPrice), int(0));
    };

    calculatedTurtleHatchSpentCoupons = (lastTurtlePrice: eggint, availableCoupons: integer): integer => {
        return this.couponsService.calculateSpentCoupons(int(lastTurtlePrice + 2e6), availableCoupons);
    };

    calculatedCanineHatchSpentCoupons = (lastCaninePrice: eggint, availableCoupons: integer): integer => {
        return this.couponsService.calculateSpentCoupons(int(lastCaninePrice + 2e6), availableCoupons);
    }; //Need to be  changed if the values is different;

    calculatedFelineHatchSpentCoupons = (lastFelinePrice: eggint, availableCoupons: integer): integer => {
        return this.couponsService.calculateSpentCoupons(int(lastFelinePrice + 2e6), availableCoupons);
    };
}

export default CommonPricesBalanceService;
