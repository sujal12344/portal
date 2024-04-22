import type { CacheApi, DuckConnection, DuckProps, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';
import { log } from '$shared/services/log';
import { isAddress } from '$shared/domain/guards';

import { get, getMany, getPaginated } from './common';
import BadRequestException from '../../exceptions/BadRequestException';
import { Paged } from '$shared/types/cache-api';

export const fetchDucksProps = async (filters: {
    assetId?: duckId | duckId[];
    lockedOn?: addressId;
}): Promise<Record<duckId, DuckProps>> => {
    const props = await getMany<DuckProps>('/v1/ducks-props', filters);

    return toRecord(props, ({ assetId }) => assetId);
};

export const fetchDucksConnections = async (filters: {
    assetId?: duckId | duckId[];
    lockedOn?: addressId;
}): Promise<Record<duckId, DuckConnection[]>> => {
    try {
        const connections = await getMany<DuckConnection>('/v1/ducks-connections', filters);

        return connections.reduce((res, connection) => {
            if (connection.duckId in res) {
                return {
                    ...res,
                    [connection.duckId]: [...res[connection.duckId], connection],
                };
            }

            return {
                ...res,
                [connection.duckId]: [connection],
            };
        }, {});
    } catch (e) {
        log('[ERROR][FETCH DUCKS CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersDucks = async (
    address: addressId,
    filters: CacheApi.UserDucksFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Duck>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    const result = getPaginated<CacheApi.Duck>(`/v1/addresses/${address}/ducks`, {
        ...filters,
        sort: sorts,
    });
    return result;
};

export const fetchLockedOnAddressesDucks = async (
    addresses: addressId[],
    filters: CacheApi.DucksFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Duck>> => {
    if (!addresses.every(isAddress)) {
        throw new BadRequestException(`One of the requested addresses is no a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Duck>('/v1/ducks', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchDuck = async (duckId: duckId): Promise<CacheApi.Duck> => get<CacheApi.Duck>(`/v1/ducks/${duckId}`);
