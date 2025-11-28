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
            const error = new Error(`Cache data is too stale for ${operationName}. Please try again.`);
            error.name = 'CacheStalenessError';
            throw error;
        }
    }
}

export const getMany = async <E>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<E[]> => {
    const baseUrl = await getBaseUrl();

    const response = await helperService.http.get<{ data: E[] }>(urlString(`${baseUrl}/api${path}`, params));

    if (options?.requireFresh) {
        await validateCacheResponse(response.headers, `getMany(${path})`);
    }

    const { data: { data = [] } = {} } = response;
    return data;
};

export const getPaginated = async <E>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<CacheApi.Paged<E>> => {
    const baseUrl = await getBaseUrl();

    const response = await helperService.http.get<CacheApi.Paged<E>>(urlString(`${baseUrl}/api${path}`, params));

    if (options?.requireFresh) {
        await validateCacheResponse(response.headers, `getPaginated(${path})`);
    }

    const { data: { data = [], pagination } = {} } = response;
    return { data, pagination };
};

export const get = async <T>(
    path: `/${string}`,
    params?: UrlParams,
    options?: CacheRequestOptions,
): Promise<T | null> => {
    const baseUrl = await getBaseUrl();

    const response = await helperService.http.get<{ entity: T }>(urlString(`${baseUrl}/api${path}`, params));

    if (options?.requireFresh) {
        await validateCacheResponse(response.headers, `get(${path})`);
    }

    const { data: { entity } = {} } = response;
    return entity;
};
