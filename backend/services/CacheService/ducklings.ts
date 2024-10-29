import { isAddress } from '$shared/domain/guards';
import { CacheApi, Sort } from '$shared/types';

import BadRequestException from '../../exceptions/BadRequestException';
import { get, getPaginated } from './common';

export const fetchUserDucklings = async (
    address: string,
    filters: CacheApi.UserDucklingsFilters = {},
    sort: Sort = 'createdAt:DESC',
): Promise<CacheApi.Paged<CacheApi.Duckling>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }

    return getPaginated<CacheApi.Duckling>(`/v1/addresses/${address}/ducklings`, { ...filters, sort });
};

export const fetchDuckling = async (ducklingId: ducklingId): Promise<CacheApi.Duckling> =>
    get<CacheApi.Duckling>(`/v1/ducklings/${ducklingId}`);

export const fetchFaultyDucklings = async (): Promise<CacheApi.Paged<CacheApi.FaultyDuckling[]>> =>
    getPaginated<CacheApi.FaultyDuckling[]>(`/v1/ducklings-faulty`);
