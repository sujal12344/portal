import { CacheApi } from '$shared/types';
import { getMany } from './common';

export const fetchFarmStats = async (): Promise<CacheApi.FarmStats[]> => getMany<CacheApi.FarmStats>(`/v1/farm-stats`);
