import type { DuckAchievements } from '$shared/types';
import { ONE_HOUR } from '$shared/constants';
import { chunkUpBy, divide, urlString } from '$shared/utils';
import CacheMap from '$shared/structures/CacheMap';
import CommonScanService from '$shared/services/scan';

import { SCAN_URL } from '../constants';
import helperService from './HelperService';
import { log, logError } from '$shared/services/log';

class BackendScanService extends CommonScanService {
    protected achievementsCacheMap = new CacheMap<duckId, DuckAchievements>({ ttl: ONE_HOUR });

    SCAN_URL = SCAN_URL;

    helperService = helperService;

    fetchAllAchievements = async (): Promise<Record<duckId, DuckAchievements>> => {
        const { data } = await this.helperService.http.get<Record<duckId, DuckAchievements>>(
            urlString(`${this.SCAN_URL}/achievements`),
        );
        Object.entries(data).forEach(([duckId, achievements]) => {
            this.achievementsCacheMap.set(duckId, achievements);
        });

        return data;
    };

    fetchAchievementsForDucks = async <T extends { assetId: string }>(
        ducks: T[],
    ): Promise<Record<duckId, DuckAchievements>> => {
        if (this.achievementsCacheMap.size === 0) {
            return this.fetchAllAchievements();
        }
        const ids = ducks.map(({ assetId }) => assetId);
        const [idsInCache, idsNotInCache] = divide(ids, (assetId) => this.achievementsCacheMap.has(assetId));

        if (idsNotInCache.length > 0) {
            const response = { ...this.achievementsCacheMap.getRecords(idsInCache) };
            const chunks = chunkUpBy(50, idsNotInCache);

            for (const chunk of chunks) {
                const chunkResult = await this.helperService.http
                    .get<Record<duckId, DuckAchievements>>(
                        urlString(`${this.SCAN_URL}/achievements`, { ids: chunk.join(',') }),
                    )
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
                this.achievementsCacheMap.set(duckId, achievements);
            });
            return response;
        }

        return this.achievementsCacheMap.getRecords(idsInCache);
    };

    addAchievements = async <T extends { assetId: string }>(
        ducks: T[],
    ): Promise<Array<T & { position: number; achievements: string[] }>> => {
        return this.fetchAchievementsForDucks(ducks).then(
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
    };
}

const scanService = new BackendScanService();

export default scanService;
