import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';
import { Nft } from '../../../cache-common/models';
import itemsRepository from '../repository/items-repository';
import type { Internal, External, ItemsFilters, Paged, Pagination, Sort } from '../types';

const convertItem = (artefact: Internal.ArtefactEntity): External.ArtefactEntity => ({
    ...artefact,
    assetId: artefact.assetId,
    issuer: artefact.issuer,
    name: artefact.name,
    owner: artefact.owner,
    auction: artefact.auction,
});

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

    return item as unknown as Internal.ItemEntity;
};

export const getOneItemData = async (assetId: string): Promise<Internal.ItemEntity | undefined> => {
    const item = await itemsRepository.getItems([assetId]);

    if (!item) {
        throw new NotFoundException(`Cannot find item with assetId ${assetId}`);
    }

    return item as unknown as Internal.ItemEntity;
};

export const getItemsOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.ArtefactEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [items] = await Promise.all([itemsRepository.getItemsOnSale(sort, { page, size })]);

    return {
        data: items[0].data.map(convertItem),
        pagination: { totalSize: items[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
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

    return { data: items[0].data, pagination: { totalSize, page, pageSize: size } };
};
