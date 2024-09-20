import type { CacheApi, Sort } from '$shared/types';
import { toRecord } from '$shared/utils';
import { log } from '$shared/services/log';
import { isAddress } from '$shared/domain/guards';

import { get, getMany, getPaginated } from './common';
import BadRequestException from '../../exceptions/BadRequestException';
import { Paged } from '$shared/types/cache-api';
import { AnimalConnection, AnimalProps } from '$shared/types/animals';

export const fetchMutantsProps = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalProps>> => {
    const props = await getMany<AnimalProps>('/v1/mutants-props', filters);

    return toRecord(props, ({ assetId }) => assetId);
};

export const fetchMutantsConnections = async (filters: {
    assetId?: animalId | animalId[];
    lockedOn?: addressId;
}): Promise<Record<animalId, AnimalConnection[]>> => {
    try {
        const connections = await getMany<AnimalConnection>('/v1/mutants-connections', filters);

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
        log('[ERROR][FETCH MUTANTS CONNECTIONS]', e);

        return {};
    }
};

export const fetchUsersMutants = async (
    address: addressId,
    filters: CacheApi.UserMutantsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Mutant>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    const result = getPaginated<CacheApi.Mutant>(`/v1/addresses/${address}/mutants`, {
        ...filters,
        sort: sorts,
    });
    return result;
};

export const fetchLockedOnAddressesMutants = async (
    addresses: addressId[],
    filters: CacheApi.UserMutantsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Mutant>> => {
    if (!addresses.every(isAddress)) {
        throw new BadRequestException(`One of the requested addresses is no a valid mainnet address`, {
            meta: { addresses },
        });
    }

    return getPaginated<CacheApi.Mutant>('/v1/mutants', { ...filters, lockedOn: addresses, sort: sorts });
};

export const fetchMutant = async (animalId: animalId): Promise<CacheApi.Mutant> =>
    get<CacheApi.Mutant>(`/v1/mutants/${animalId}`);
