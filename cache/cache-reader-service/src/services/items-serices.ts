import type { Internal, ItemsFilters, Paged, Pagination, Sort } from '../types';
import itemsRepository from '../repository/items-repository';
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';

export const getEmptyPerches = async (address: string): Promise<Record<string, number>> => {
    const perches = await itemsRepository.getUserPerches(address);

    return perches.reduce(
        (res, { color, available }) => {
            res[color] = available;

            return res;
        },
        {
            R: 0,
            G: 0,
            B: 0,
            U: 0,
        },
    );
};

export const getEmptyVPerches = async (address: string): Promise<Record<string, number>> => {
    const perches = await itemsRepository.getUserVPerches(address);

    return perches.reduce(
        (res, { color, available }) => {
            res[color] = available;

            return res;
        },
        {
            R: 0,
            G: 0,
            B: 0,
            Y: 0,
        },
    );
};

export const getItem = async (assetId: string): Promise<Internal.ItemEntity | undefined> => {
    const [item] = await itemsRepository.getItems([assetId]);

    if (!item) {
        throw new NotFoundException(`Cannot find item with assetId ${assetId}`);
    }

    return item;
};

export const getUserRaceSuites = async (
    address: string,
    filter?: ItemsFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.AccessItemEntity>> => {
    const { onlyAvailable = false } = filter ?? {};
    const { page, size } = withFallbackPaging(pagination);
    const [items, totalSize] = onlyAvailable
        ? await Promise.all([
              itemsRepository.getAvailableUserRaceSuites(address, { page, size }, sort),
              itemsRepository.getAvailableUserRaceSuitesTotalSize(address),
          ])
        : await Promise.all([
              itemsRepository.getUserRaceSuites(address, { page, size }, sort),
              itemsRepository.getUserRaceSuitesTotalSize(address),
          ]);

    return { data: items, pagination: { totalSize, page, pageSize: size } };
};

export const getUserArGlasses = async (
    address: string,
    filter?: ItemsFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.AccessItemEntity>> => {
    const { onlyAvailable = false } = filter ?? {};
    const { page, size } = withFallbackPaging(pagination);
    const [items, totalSize] = onlyAvailable
        ? await Promise.all([
              itemsRepository.getAvailableUserArGlasses(address, { page, size }, sort),
              itemsRepository.getAvailableUserArGlassesTotalSize(address),
          ])
        : await Promise.all([
              itemsRepository.getUserArGlasses(address, { page, size }, sort),
              itemsRepository.getUserArGlassesTotalSize(address),
          ]);

    return { data: items, pagination: { totalSize, page, pageSize: size } };
};

export const getUserMantles = async (
    address: string,
    filter?: ItemsFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.MantleEntity>> => {
    const { onlyAvailable = false } = filter ?? {};
    const { page, size } = withFallbackPaging(pagination);
    const [items, totalSize] = onlyAvailable
        ? await Promise.all([
              itemsRepository.getAvailableUserMantles(address, { page, size }, sort),
              itemsRepository.getAvailableUserMantlesTotalSize(address),
          ])
        : await Promise.all([
              itemsRepository.getUserMantles(address, { page, size }, sort),
              itemsRepository.getUserMantlesTotalSize(address),
          ]);

    return { data: items, pagination: { totalSize, page, pageSize: size } };
};

export const getUserItems = async (
    address: string,
    filter?: ItemsFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.ItemEntity>> => {
    const { onlyAvailable = false } = filter ?? {};
    const { page, size } = withFallbackPaging(pagination);
    const [items, totalSize] = onlyAvailable
        ? await Promise.all([
              itemsRepository.getAvailableUserItems(address, { page, size }, sort),
              itemsRepository.getAvailableUserItemsTotalSize(address),
          ])
        : await Promise.all([
              itemsRepository.getUserItems(address, { page, size }, sort),
              itemsRepository.getUserItemsTotalSize(address),
          ]);

    return { data: items, pagination: { totalSize, page, pageSize: size } };
};
