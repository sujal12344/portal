import { CacheApi } from '$shared/types';
import { getMany } from './common';

export const fetchExcludedRichlist = async (): Promise<CacheApi.Richlist[]> =>
    getMany<CacheApi.Richlist>(`/v1/richlist/excluded`);
