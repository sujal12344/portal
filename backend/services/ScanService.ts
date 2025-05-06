import { ONE_HOUR } from '$shared/constants';
import CommonScanService from '$shared/services/scan';
import CacheMap from '$shared/structures/CacheMap';
import type { AssetDetails, DuckAchievements } from '$shared/types';
import { chunkUpBy, divide, urlString } from '$shared/utils';

import { log, logError } from '$shared/services/log';
import { MutantAchievements, TurtleAchievements } from '$shared/types/scan';
import { SCAN_URL } from '../constants';
import helperService from './HelperService';
import { IScanItemMarketSignature } from '$shared/types/marketplaces';

class BackendScanService extends CommonScanService {
    protected duckAchievementsCacheMap = new CacheMap<duckId, DuckAchievements>({ ttl: ONE_HOUR });

    protected trtlAchievementsCacheMap = new CacheMap<turtleId, TurtleAchievements>({ ttl: ONE_HOUR });

    protected mtntAchievementsCacheMap = new CacheMap<string, MutantAchievements>({ ttl: ONE_HOUR });

    SCAN_URL = SCAN_URL;

    helperService = helperService;

    fetchAllTrtleAchievements = async (): Promise<Record<turtleId, TurtleAchievements>> => {
        const { data } = await this.helperService.http.get<Record<turtleId, TurtleAchievements>>(
            urlString(`${this.SCAN_URL}/trtl/achievements`),
        );
        Object.entries(data).forEach(([turtleId, achievements]) => {
            this.trtlAchievementsCacheMap.set(turtleId, achievements);
        });

        return data;
    };

    fetchAllMtntAchievements = async (): Promise<Record<string, MutantAchievements>> => {
        const { data } = await this.helperService.http.get<Record<string, MutantAchievements>>(
            urlString(`${this.SCAN_URL}/mtnt/achievements`),
        );
        Object.entries(data).forEach(([string, achievements]) => {
            this.mtntAchievementsCacheMap.set(string, achievements);
        });

        return data;
    };

    fetchAllAchievements = async (): Promise<Record<duckId, DuckAchievements>> => {
        const { data } = await this.helperService.http.get<Record<duckId, DuckAchievements>>(
            urlString(`${this.SCAN_URL}/achievements`),
        );
        Object.entries(data).forEach(([duckId, achievements]) => {
            this.duckAchievementsCacheMap.set(duckId, achievements);
        });

        return data;
    };

    fetchAchievementsForTurtles = async <T extends { assetId: string }>(
        turtles: T[],
    ): Promise<Record<duckId, DuckAchievements>> => {
        if (this.trtlAchievementsCacheMap.size === 0) {
            return this.fetchAllTrtleAchievements();
        }
        const ids = turtles.map(({ assetId }) => assetId);
        const [idsInCache, idsNotInCache] = divide(ids, (assetId) => this.trtlAchievementsCacheMap.has(assetId));

        if (idsNotInCache.length > 0) {
            const response = { ...this.trtlAchievementsCacheMap.getRecords(idsInCache) };
            const chunks = chunkUpBy(50, idsNotInCache);

            for (const chunk of chunks) {
                const chunkResult = await this.helperService.http
                    .get<
                        Record<duckId, DuckAchievements>
                    >(urlString(`${this.SCAN_URL}/trtl/achievements`, { ids: chunk.join(',') }))
                    .then(
                        ({ data }) => data ?? {},
                        (e) => {
                            logError(e, '[ERROR][TURTLE ACHIEVEMENTS]');
                            return {};
                        },
                    );
                Object.assign(response, chunkResult);
            }
            Object.entries(response).forEach(([duckId, achievements]) => {
                this.trtlAchievementsCacheMap.set(duckId, achievements);
            });
            return response;
        }

        return this.trtlAchievementsCacheMap.getRecords(idsInCache);
    };

    fetchAchievementsForMutants = async <T extends { assetDetails: AssetDetails } & MutantWithAssetDetails>(
        mutants: T[],
    ): Promise<Record<string, MutantAchievements>> => {
        if (this.mtntAchievementsCacheMap.size === 0) {
            return this.fetchAllMtntAchievements();
        }
        const ids = mutants.map((mutant) => mutant.assetDetails.assetId);
        const [idsInCache, idsNotInCache] = divide(ids, (assetId) => this.mtntAchievementsCacheMap.has(assetId));

        if (idsNotInCache.length > 0) {
            const response = { ...this.mtntAchievementsCacheMap.getRecords(idsInCache) };
            const chunks = chunkUpBy(50, idsNotInCache);

            for (const chunk of chunks) {
                const chunkResult = await this.helperService.http
                    .get<
                        Record<string, MutantAchievements>
                    >(urlString(`${this.SCAN_URL}/mtnt/achievements`, { ids: chunk.join(',') }))
                    .then(
                        ({ data }) => data ?? {},
                        (e) => {
                            logError(e, '[ERROR][MUTANT ACHIEVEMENTS]');
                            return {};
                        },
                    );
                Object.assign(response, chunkResult);
            }
            Object.entries(response).forEach(([string, achievements]) => {
                this.mtntAchievementsCacheMap.set(string, achievements);
            });
            return response;
        }

        return this.trtlAchievementsCacheMap.getRecords(idsInCache);
    };

    fetchAchievementsForDucks = async <T extends { assetId: string }>(
        ducks: T[],
    ): Promise<Record<duckId, DuckAchievements>> => {
        if (this.duckAchievementsCacheMap.size === 0) {
            return this.fetchAllAchievements();
        }
        const ids = ducks.map(({ assetId }) => assetId);
        const [idsInCache, idsNotInCache] = divide(ids, (assetId) => this.duckAchievementsCacheMap.has(assetId));

        if (idsNotInCache.length > 0) {
            const response = { ...this.duckAchievementsCacheMap.getRecords(idsInCache) };
            const chunks = chunkUpBy(50, idsNotInCache);

            for (const chunk of chunks) {
                const chunkResult = await this.helperService.http
                    .get<
                        Record<duckId, DuckAchievements>
                    >(urlString(`${this.SCAN_URL}/achievements`, { ids: chunk.join(',') }))
                    .then(
                        ({ data }) => data ?? {},
                        (e) => {
                            logError(e, '[ERROR][ACHIEVEMENTS]');
                            return {};
                        },
                    );
                Object.assign(response, chunkResult);
            }
            Object.entries(response).forEach(([duckId, achievements]) => {
                this.duckAchievementsCacheMap.set(duckId, achievements);
            });
            return response;
        }

        return this.duckAchievementsCacheMap.getRecords(idsInCache);
    };

    addAchievements = async <T extends { assetId: string }>(
        ducks: T[],
    ): Promise<Array<T & { position: number; achievements: string[] }>> =>
        this.fetchAchievementsForDucks(ducks).then(
            (data) =>
                ducks.map((duck) => ({
                    ...duck,
                    position: data[duck.assetId]?.n ?? 0,
                    achievements: data[duck.assetId]?.a ?? [],
                })),
            (e) => {
                log('[ERROR][ADD_ACHIEVEMENTS]', e?.message, e);
                return ducks.map((duck) => ({ ...duck, position: 0, achievements: [] }));
            },
        );

    addAchievementsTurtles = async <T extends { assetId: string }>(
        turtles: T[],
    ): Promise<Array<T & { position: number; achievements: string[] }>> =>
        this.fetchAchievementsForTurtles(turtles).then(
            (data) =>
                turtles.map((duck) => ({
                    ...duck,
                    position: data[duck.assetId]?.n ?? 0,
                    achievements: data[duck.assetId]?.a ?? [],
                })),
            (e) => {
                log('[ERROR][TRTLE_ADD_ACHIEVEMENTS]', e?.message, e);
                return turtles.map((duck) => ({ ...duck, position: 0, achievements: [] }));
            },
        );

    fetchItemsMarketSignature = async (itemName: string): Promise<IScanItemMarketSignature> => {
        const { data } = await this.helperService.http.get<IScanItemMarketSignature>(
            urlString(`${this.SCAN_URL}/market/items/signature`, { item: itemName }),
        );

        return data;
    };
}

const scanService = new BackendScanService();

export default scanService;
