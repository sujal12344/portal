import { isAddress } from '$shared/domain/guards';
import { log } from '$shared/services/log';
import type { CacheApi, DuckProps, Pagination, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';

import { Paged } from '$shared/types/cache-api';
import { AnimalConnection } from '$shared/types/animals';
import BadRequestException from '../../exceptions/BadRequestException';
import { get, getMany, getPaginated } from './common';
import { DuckConnection } from '$shared/types/ducks';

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
}): Promise<Record<duckId, AnimalConnection[]>> => {
    try {
        const connections = await getMany<DuckConnection>('/v1/ducks-connections', filters);
        return connections
            .map((props) => ({ ...props, animalId: props.duckId }))
            .reduce((res, connection) => {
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
        log('[ERROR][FETCH DUCKS CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersDucks = async (
    address: addressId,
    filters: CacheApi.UserAnimalsFilters & { rentedByMe?: boolean } = {},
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
        throw new BadRequestException(`One of the requested addresses is not a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Duck>('/v1/ducks', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchDucksOnSale = async (
    filters: Pagination = {},
    assetIds?: string[],
): Promise<Paged<CacheApi.Duck>> => {
    const ducksOnSale = await getPaginated<CacheApi.Duck>(`/v1/ducks/on-sale`, {
        ...filters,
        assetIds,
    });
    return ducksOnSale;
};

export const fetchDuck = async (duckId: duckId): Promise<CacheApi.Duck> => get<CacheApi.Duck>(`/v1/ducks/${duckId}`);
