import type { CacheApi, Sort } from '$shared/types';
import { isAddress } from '$shared/domain/guards';

import { getPaginated } from './common';
import BadRequestException from '../../exceptions/BadRequestException';
import { Paged } from '$shared/types/cache-api';

export const fetchUsersTurtles = async (
    address: addressId,
    filters: CacheApi.UserTurtlesFilters = {},
    sorts: Sort = 'createdAt:DESC',
): Promise<Paged<CacheApi.Turtle>> => {
    if (!isAddress(address)) {
        throw new BadRequestException(`${address} is not a valid mainnet address`);
    }
    return getPaginated<CacheApi.Turtle>(`/v1/addresses/${address}/turtles`, {
        ...filters,
        sort: sorts,
    });
};
