import axios from 'axios';

import { KnownReferrers } from '../../backend/models/mongo/known-referrer';
import { configService } from './config/ConfigService';
import type { ApiDuck, ApiDuckEntity, ApiDuckV2 } from './config/types';
import { ONE_MINUTE } from './constants';
import { isPortTaken } from './domain/net';
import CacheMap from './structures/CacheMap';
import { BackendException, RequestException } from './structures/exceptions';
import type { CachedMarketplace, DuckProps, IDuckDetailsV2, ITurtleDetailsV2, KnownAddress } from './types';
import { DuckDetails } from './types/ducks';
import { isDevEnv, log, singleton, toRecord } from './utils';

const BACKEND_URL = configService.getValue('BACKEND_URL');
const CACHE_READER_URL = configService.getValue('CACHE_READER_URL');
const CACHE_WRITER_URL = configService.getValue('CACHE_WRITER_URL');

export class ApiService {
    protected ducksCache = new CacheMap<string, Promise<ApiDuckV2>>({ ttl: ONE_MINUTE });

    protected isBackendRunning = singleton(async (): Promise<boolean> => {
        if (!isDevEnv()) {
            return true;
        }
        const isRunning = await isPortTaken(8000);

        if (!isRunning) {
            log('Backend not running, skip API usage');
        }

        return isRunning;
    });

    async getDuckConnections(address: string) {
        if (!(await this.isBackendRunning())) {
            return [];
        }
        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v2/ducks/${address}/connections`, {});
            return data.data;
        } catch (e) {
            log('[ERROR][GET DUCKS CONNECTION ON ADDRESS]', e);
            return [];
        }
    }

    async getDucksOnAddressV2(address: string): Promise<ApiDuckV2[]> {
        if (!(await this.isBackendRunning())) {
            return [];
        }

        try {
            const { data: result } = await axios.get<{ data: { data: ApiDuckV2[] } }>(
                `${BACKEND_URL}/api/v2/ducks/locked-on/${address}`,
                {
                    params: {
                        size: 200_000,
                    },
                },
            );
            const data = result.data.data;

            data.forEach((duck) => {
                this.ducksCache.set(duck.assetId, Promise.resolve(duck));
            });

            return data;
        } catch (e) {
            log('[ERROR][GET DUCKS ON ADDRESS]', e);
            return [];
        }
    }

    async getKnownAddressRecord(): Promise<Record<string, KnownAddress>> {
        if (!(await this.isBackendRunning())) {
            return {};
        }
        const { data: { data = [] } = {} } = await axios.get<{ data: KnownAddress[] }>(
            `${BACKEND_URL}/api/v1/admin/known-addresses`,
        );

        return toRecord(data, ({ address }) => address);
    }

    async getAddressRecordOfKnownReferrers(): Promise<Record<string, KnownReferrers>> {
        if (!(await this.isBackendRunning())) {
            return {};
        }

        const { data: { entity = [] } = {} } = await axios.get<{ entity: KnownReferrers[] }>(
            `${BACKEND_URL}/api/v1/admin/known-of-refferer`,
        );

        return toRecord(entity, ({ address }) => address);
    }

    async getOneDuckDetailsV2(duckId: string): Promise<ApiDuckV2> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get<ApiDuckEntity>(`${BACKEND_URL}/api/v2/ducks/${duckId}`);
            if (!data.entity.huntPower) {
                data.entity.huntPower = data.entity.rarity;
                data.entity.rarity = data.entity.oldRarity;
            }
            return data.entity;
        } catch (e) {
            log('[ERROR][GET DUCK DETAILS V2]', e);
            return null;
        }
    }
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    async getAllXmasStbleDucks(address: string): Promise<any> {
        try {
            const baseUrl = `${BACKEND_URL}/api/v2/ducks/locked-on/${address}`;
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { data } = await axios.get<any>(baseUrl, {
                params: {
                    size: 200_000,
                },
            });

            const { data: result } = data;
            return result.data;
        } catch (error) {
            console.error('Error fetching data:', error);
            return []; // Return empty array instead of undefined to prevent .map() crash
        }
    }

    async getCachedMarketplace(): Promise<CachedMarketplace> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v1/cache/marketplace`);
            return data;
        } catch (e) {
            log('[ERROR][GET CACHED MARKETPLACE DATA]', e);
            return null;
        }
    }

    async getHuntDucks(address: string): Promise<IDuckDetailsV2[]> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v2/addresses/${address}/ducks/locked`, {
                params: {
                    on: ['hunt', 'rent'],
                    details: false,
                    unlocked: false,
                    size: 200_000,
                },
            });

            return data;
        } catch (e) {
            log('[ERROR][GET LOCKED DUCKS DATA]', e);
            return null;
        }
    }

    async getFarmingTurtlesV2(address: string): Promise<ITurtleDetailsV2[]> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v2/addresses/${address}/turtles`, {
                params: {
                    withStakedOn: ['farming'],
                },
            });

            return data;
        } catch (e) {
            log('[ERROR][GET LOCKED TURTLES DATA]', e);
            return null;
        }
    }
    async CheckCollectiveFarms(address: string): Promise<boolean> {
        try {
            const { data } = await axios.get(`${CACHE_READER_URL}/api/v1/collective-farms`);
            for (const item of data) {
                if (item.contract === address) return true;
            }
            return false;
        } catch (e) {
            log('[ERROR][GET COLLECTIVE FARMS DATA]', e);
            return null;
        }
    }
    async getDuckProps(
        params: { assetId?: string | string[]; lockedOn?: string } = {},
    ): Promise<Record<string, DuckProps>> {
        try {
            const { data: { data = [] } = {} } = await axios.get<{ data: DuckProps[] }>(
                `${CACHE_READER_URL}/api/v1/ducks-props`,
                {
                    params,
                },
            );

            return toRecord(data, ({ assetId }) => assetId);
        } catch (e) {
            log('[ERROR][GET DUCKS PROPS DATA]', e);
            return null;
        }
    }

    async updateDuckProductivity(params: Array<{ genotype: string; productivity: number }>): Promise<void> {
        try {
            await axios.post(`${CACHE_WRITER_URL}/api/ducks/productivity`, params);
        } catch (e) {
            log('[ERROR][UPDATE DUCK PRODUCTIVITY]', e);
        }
    }
    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    async getUserBoosters(userAddress: string): Promise<any[]> {
        try {
            //eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { data: { entity = [] } = {} } = await axios.get<{ entity: any[] }>(
                `${CACHE_READER_URL}/api/v1/boosters/${userAddress}`,
            );

            return entity;
        } catch (e) {
            log('[ERROR][GET USER BOOSTERS]', e);
            return null;
        }
    }

    /**
     * @deprecated
     * @param duckId
     */
    async getOneDuckDetails(duckId: string): Promise<ApiDuck> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get<ApiDuck>(`${BACKEND_URL}/api/v1/ducks/nft/${duckId}`);
            return data;
        } catch (e) {
            if (axios.isAxiosError(e)) {
                if (e.response?.status === 404) {
                    throw new RequestException('Not Found', "Can't find a duck", { origin: e.toJSON() });
                }
                throw new BackendException(e.toJSON());
            }

            throw new BackendException(e);
        }
    }

    /**
     * @deprecated
     */
    async getLockedHuntDucks(address: string): Promise<DuckDetails[]> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v1/address/${address}/ducks`, {
                params: {
                    withStakedOn: ['hunt', 'rented'],
                    with: ['achievements', 'breedStatus'],
                },
            });
            return data;
        } catch (e) {
            log('[ERROR][GET LOCKED DUCKS DATA]', e);
            return null;
        }
    }

    /**
     * @deprecated
     */
    async getFarmingTurtles(address: string): Promise<DuckDetails[]> {
        if (!(await this.isBackendRunning())) {
            return null;
        }

        try {
            const { data } = await axios.get(`${BACKEND_URL}/api/v1/address/${address}/turtles`, {
                params: {
                    withStakedOn: ['farming'],
                },
            });

            return data;
        } catch (e) {
            log('[ERROR][GET LOCKED TURTLES DATA]', e);
            return null;
        }
    }

    /**
     * @deprecated
     */
    async getDucksOnAddress(address: string): Promise<ApiDuck[]> {
        if (!(await this.isBackendRunning())) {
            return [];
        }

        try {
            const { data } = await axios.get<ApiDuck[]>(`${BACKEND_URL}/api/v1/ducks/address/${address}`, {
                params: {
                    with: ['rentedDuck'],
                },
            });

            return data;
        } catch (e) {
            log('[ERROR][GET DUCKS ON ADDRESS]', e);
            return [];
        }
    }
}

const apiService = new ApiService();

export default apiService;
