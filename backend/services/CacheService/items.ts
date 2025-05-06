import { isAddress } from '$shared/domain/guards';
import type { CacheApi, Pagination, Sort } from '$shared/types';
import { Paged } from '$shared/types/cache-api';

import BadRequestException from '../../exceptions/BadRequestException';
import { get, getPaginated } from './common';

const DEFAULT_PERCHES = {
    R: 0,
    G: 0,
    B: 0,
    U: 0,
};

export const fetchUserItems = async (
    address: addressId,
    filters: CacheApi.UserItemsFilters = { onlyAvailable: false },
    sort: Sort = 'createdAt:DESC',
): Promise<CacheApi.Paged<CacheApi.Item>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} in not a valid mainnet address`);
    }
    return getPaginated<CacheApi.Item>(`/v1/addresses/${address}/items`, { ...filters, sort });
};

export const fetchUserAvailablePerches = async (address: addressId): Promise<CacheApi.EmptyPerches> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} in not a valid mainnet address`);
    }

    const emptyPerches = await get<CacheApi.EmptyPerches>(`/v1/addresses/${address}/empty-perches`);

    return emptyPerches ?? DEFAULT_PERCHES;
};

export const fetchItem = async (itemId: itemId): Promise<CacheApi.ItemV2> =>
    get<CacheApi.ItemV2>(`/v1/items/${itemId}`);

export const fetchArtefactsOnSale = async (filters: Pagination = {}): Promise<Paged<CacheApi.Item>> => {
    const itemsOnSale = await getPaginated<CacheApi.Item>(`/v1/items/on-sale`, {
        ...filters,
    });
    return itemsOnSale;
};

export const fetchUserFreeMantles = async (address: addressId): Promise<CacheApi.MantleData> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} in not a valid mainnet address`);
    }
    return get<CacheApi.MantleData>(`/v1/addresses/${address}/mantles/free`);
};
