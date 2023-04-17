import { CacheApi, UrlParams } from '$shared/types';
import { isDevOnlyEnv, singleton, urlString } from '$shared/utils';
import { log } from '$shared/services/log';

import { CACHE_READER_URL } from '../../constants';
import { isPortTaken } from '../../utils';
import helperService from '../HelperService';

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

export const getMany = async <E>(path: `/${string}`, params?: UrlParams): Promise<E[]> => {
    const baseUrl = await getBaseUrl();

    const { data: { data = [] } = {} } = await helperService.http.get<{ data: E[] }>(
        urlString(`${baseUrl}/api${path}`, params),
    );

    return data;
};

export const getPaginated = async <E>(path: `/${string}`, params?: UrlParams): Promise<CacheApi.Paged<E>> => {
    const baseUrl = await getBaseUrl();

    const { data: { data = [], pagination } = {} } = await helperService.http.get<CacheApi.Paged<E>>(
        urlString(`${baseUrl}/api${path}`, params),
    );

    return { data, pagination };
};

export const get = async <T>(path: `/${string}`, params?: UrlParams): Promise<T | null> => {
    const baseUrl = await getBaseUrl();

    const { data: { entity } = {} } = await helperService.http.get<{ entity: T }>(
        urlString(`${baseUrl}/api${path}`, params),
    );

    return entity;
};
