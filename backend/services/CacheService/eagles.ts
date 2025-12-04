import { isAddress } from '$shared/domain/guards';
import { log } from '$shared/services/log';
import type { CacheApi, Pagination, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';

import { AnimalConnection, AnimalProps } from '$shared/types/animals';
import { Paged } from '$shared/types/cache-api';
import BadRequestException from '../../exceptions/BadRequestException';
import { get, getMany, getPaginated } from './common';

export const fetchEaglesProps = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalProps>> => {
    const props = await getMany<AnimalProps>('/v1/eagles-props', filters);

    return toRecord(props, ({ assetId }) => assetId);
};

export const fetchEaglesConnections = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalConnection[]>> => {
    try {
        const connections = await getMany<AnimalConnection>('/v1/eagles-connections', filters);

        return connections.reduce((res, connection) => {
            if (connection.animalId in res) {
                return {
                    ...res,
                    [connection.animalId]: [...res[connection.animalId], connection],
                };
            }

            return {
                ...res,
                [connection.animalId]: [connection],
            };
        }, {});
    } catch (e) {
        log('[ERROR][FETCH EAGLES CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersEagles = async (
    address: addressId,
    filters: CacheApi.UserAnimalsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Animal>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    const result = getPaginated<CacheApi.Animal>(`/v1/addresses/${address}/eagles`, {
        ...filters,
        sort: sorts,
    });
    return result;
};

export const fetchLockedOnAddressesEagles = async (
    addresses: addressId[],
    filters: CacheApi.AnimalsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Animal>> => {
    if (!addresses.every(isAddress)) {
        throw new BadRequestException(`One of the requested addresses is not a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Animal>('/v1/eagles', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchEagle = async (animalId: animalId): Promise<CacheApi.Animal> =>
    get<CacheApi.Animal>(`/v1/eagles/${animalId}`);

export const fetchEaglesOnSale = async (filters: Pagination = {}): Promise<Paged<CacheApi.Animal>> => {
    const eaglesOnSale = await getPaginated<CacheApi.Animal>(`/v1/eagles/on-sale`, {
        ...filters,
    });
    return eaglesOnSale;
};
