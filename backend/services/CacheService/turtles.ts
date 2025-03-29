import { isAddress } from '$shared/domain/guards';
import { log } from '$shared/services/log';
import type { CacheApi, Pagination, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';

import { AnimalConnection, AnimalProps } from '$shared/types/animals';
import { Paged } from '$shared/types/cache-api';
import BadRequestException from '../../exceptions/BadRequestException';
import { get, getMany, getPaginated } from './common';

export const fetchTurtlesProps = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalProps>> => {
    const props = await getMany<AnimalProps>('/v1/turtles-props', filters);

    return toRecord(props, ({ assetId }) => assetId);
};

export const fetchTurtlesConnections = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalConnection[]>> => {
    try {
        const connections = await getMany<AnimalConnection>('/v1/turtles-connections', filters);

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
        log('[ERROR][FETCH TURTLES CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersTurtles = async (
    address: addressId,
    filters: CacheApi.UserAnimalsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Turtle>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    const result = getPaginated<CacheApi.Turtle>(`/v1/addresses/${address}/turtles`, {
        ...filters,
        sort: sorts,
    });
    return result;
};

export const fetchLockedOnAddressesTurtles = async (
    addresses: addressId[],
    filters: CacheApi.TurtlesFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Turtle>> => {
    if (!addresses.every(isAddress)) {
        throw new BadRequestException(`One of the requested addresses is no a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Turtle>('/v1/turtles', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchTurtle = async (animalId: animalId): Promise<CacheApi.Turtle> =>
    get<CacheApi.Turtle>(`/v1/turtles/${animalId}`);

export const fetchTurtlesOnSale = async (filters: Pagination = {}): Promise<Paged<CacheApi.Turtle>> => {
    const turtlesOnSale = await getPaginated<CacheApi.Turtle>(`/v1/turtles/on-sale`, {
        ...filters,
    });
    return turtlesOnSale;
};
