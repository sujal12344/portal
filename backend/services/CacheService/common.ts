import { log } from '$shared/services/log';
import { CacheApi, UrlParams } from '$shared/types';
import { isDevOnlyEnv, singleton, urlString } from '$shared/utils';

import { CACHE_READER_URL } from '../../constants';
import { isPortTaken } from '../../utils';
import helperService from '../HelperService';
import { extractCacheHeight, validateCacheFreshness } from '../../utils/validateCacheFreshness';

const MAIN_CACHE_READER_URL = CACHE_READER_URL;

const STAGING_CACHE_READER_URL = 'https://cache.staging.wavesducks.com';

const isCacheServiceRunning = singleton(async (): Promise<boolean> => {
    if (!isDevOnlyEnv()) {
        return true;
    }
    const isRunning = await isPortTaken(8005);

    if (!isRunning) {
        log('Local cache reader not running, use staging one');
    }

    return isRunning;
});

export const getBaseUrl = (): Promise<string> =>
    isCacheServiceRunning().then((isRunning) => (isRunning ? MAIN_CACHE_READER_URL : STAGING_CACHE_READER_URL));

export type CacheRequestOptions = {
    requireFresh?: boolean;
};

/**
 * Validates cache response freshness to prevent using stale data.
 */

async function validateCacheResponse(headers: Record<string, any>, operationName: string): Promise<void> {
    const cacheHeight = extractCacheHeight(headers);

    if (cacheHeight !== null) {
        const isFresh = await validateCacheFreshness(cacheHeight);

        if (!isFresh) {
            // Cache is stale, but we still return the data to avoid breaking the UI.
            log(`[CACHE-VALIDATION] Cache is stale for ${operationName}.`);
        }
    }
}

export const getMany = async <E>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<E[]> => {
    try {
        const baseUrl = await getBaseUrl();

        const response = await helperService.http.get<{ data: E[] }>(urlString(`${baseUrl}/api${path}`, params));

        if (options?.requireFresh) {
            await validateCacheResponse(response.headers, `getMany(${path})`);
        }

        const { data: { data = [] } = {} } = response;
        return data;
    } catch (error) {
        log(`[CACHE-SERVICE][getMany] Error fetching from ${path}:`, error);
        return [];
    }
};

export const getPaginated = async <E>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<CacheApi.Paged<E>> => {
    try {
        const baseUrl = await getBaseUrl();

        const response = await helperService.http.get<CacheApi.Paged<E>>(urlString(`${baseUrl}/api${path}`, params));

        if (options?.requireFresh) {
            await validateCacheResponse(response.headers, `getPaginated(${path})`);
        }

        const { data: { data = [], pagination } = {} } = response;
        return { data, pagination };
    } catch (error) {
        log(`[CACHE-SERVICE][getPaginated] Error fetching from ${path}:`, error);
        return { data: [], pagination: undefined };
    }
};

export const get = async <T>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<T | null> => {
    try {
        const baseUrl = await getBaseUrl();

        const response = await helperService.http.get<{ entity: T }>(urlString(`${baseUrl}/api${path}`, params));

        if (options?.requireFresh) {
            await validateCacheResponse(response.headers, `get(${path})`);
        }

        const { data: { entity } = {} } = response;
        return entity;
    } catch (error) {
        log(`[CACHE-SERVICE][get] Error fetching from ${path}:`, error);
        return null;
    }
};
