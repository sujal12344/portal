import type { CacheApi, Sort } from '$shared/types';
import { isAddress } from '$shared/domain/guards';

import { getPaginated } from './common';
import BadRequestException from '../../exceptions/BadRequestException';
import { Paged } from '$shared/types/cache-api';

export const fetchUsersMutants = async (
    address: addressId,
    filters: CacheApi.UserMutantsFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Mutant>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    return getPaginated<CacheApi.Mutant>(`/v1/addresses/${address}/mutants`, {
        ...filters,
        sort: sorts,
    });
};

export const fetchAllMutants = async (): Promise<Paged<CacheApi.Mutant>> =>
    getPaginated<CacheApi.Mutant>(`/v1/all-mutants`);
