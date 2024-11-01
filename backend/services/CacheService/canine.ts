import { isAddress } from '$shared/domain/guards';
import { log } from '$shared/services/log';
import type { CacheApi, Pagination, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';

import { AnimalConnection, AnimalProps } from '$shared/types/animals';
import { Paged } from '$shared/types/cache-api';
import BadRequestException from '../../exceptions/BadRequestException';
import { get, getMany, getPaginated } from './common';

export const fetchCaninesProps = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalProps>> => {
    const props = await getMany<AnimalProps>('/v1/canines-props', filters);

    return toRecord(props, ({ assetId }) => assetId);
};

export const fetchCaninesConnections = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalConnection[]>> => {
    try {
        const connections = await getMany<AnimalConnection>('/v1/canines-connections', filters);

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
        log('[ERROR][FETCH CANINES CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersCanines = async (
    address: addressId,
    filters: CacheApi.UserCaninesFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Canine>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    const result = getPaginated<CacheApi.Canine>(`/v1/addresses/${address}/canines`, {
        ...filters,
        sort: sorts,
    });
    return result;
};

export const fetchLockedOnAddressesCanines = async (
    addresses: addressId[],
    filters: CacheApi.CaninesFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Canine>> => {
    if (!addresses.every(isAddress)) {
        throw new BadRequestException(`One of the requested addresses is no a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Canine>('/v1/canines', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchCanine = async (animalId: animalId): Promise<CacheApi.Canine> =>
    get<CacheApi.Canine>(`/v1/canines/${animalId}`);

export const fetchCaninesOnSale = async (filters: Pagination = {}): Promise<Paged<CacheApi.Canine>> => {
    const caninesOnSale = await getPaginated<CacheApi.Canine>(`/v1/canines/on-sale`, {
        ...filters,
    });
    return caninesOnSale;
};
