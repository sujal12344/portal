import type { CacheApi, Sort } from '$shared/types';

import { get, getPaginated } from './common';

export const fetchRentalDucks = async (
    filters: CacheApi.RentalDucksFilters = {},
    sort: Sort = 'createdAt:DESC',
): Promise<CacheApi.Paged<CacheApi.RentalDuck>> =>
    getPaginated<CacheApi.RentalDuck>(`/v1/rental-place`, { ...filters, sort });

export const fetchOneRentalDuck = async (duckId: string): Promise<CacheApi.RentalDuck> =>
    get<CacheApi.RentalDuck>(`/v1/rental-place/${duckId}`);
