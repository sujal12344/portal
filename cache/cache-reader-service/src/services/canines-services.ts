import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';
import caninesRepository from '../repository/canines-repository';
import { calculateRarity } from '../domain/ducks'; // TODO: canines
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';

const convertCanineProps = (canineProps: Internal.CanineProps): External.AnimalProps => ({
    assetId: canineProps.assetId,
    oldRarity: canineProps.generation === 'J' ? 100 : calculateRarity(canineProps.caninesWithSameGenotype),
    rarity: canineProps.generation === 'J' ? 100 : calculateRarity(canineProps.caninesWithSameGenesTemplate),
    canBreed: !canineProps.offspring,
    offspring: canineProps.offspring,
    parents: canineProps.parents,
    issueNumber: canineProps.issueNumber,
    achievements: canineProps.achievements,
    genotype: canineProps.genotype,
    productivity: canineProps.productivity,
    basePower: canineProps.basePower,
});

const convertCanine = (canine: Internal.CanineEntity): External.AnimalEntity => ({
    ...convertCanineProps(canine),
    assetId: canine.assetId,
    issueHeight: canine.issueHeight,
    createdAt: canine.createdAt,
    issuer: canine.issuer,
    name: canine.name,
    originTransactionId: canine.originTransactionId,
    type: canine.type,
    owner: canine.owner,
    exists: canine.owner !== '' && canine.excluded !== true,
    auction: canine.auction,
    connections: canine.connections,
    locks: canine.locks,
});

export const getOneCanine = async (assetId: string) => {
    const [canine] = await caninesRepository.getCanines([assetId]);
    if (!canine) {
        throw new NotFoundException(`Canine with assetId ${assetId} cannot be found`);
    }

    return convertCanine(canine);
};

export const getUsersCanines = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines, totalSize] = await Promise.all([
        caninesRepository.getUsersCanines(address, filters, sort, { page, size }),
        caninesRepository.getUsersCaninesTotalSize(address, filters),
    ]);

    return {
        data: canines.map(convertCanine),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getLockedCanines = async (
    dApps: string[],
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines, totalSize] = await Promise.all([
        caninesRepository.getLockedCanines(dApps, filters, sort, { page, size }),
        caninesRepository.getLockedCaninesTotalSize(dApps, filters),
    ]);

    return {
        data: canines.map(convertCanine),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getCaninesOnSale = async (
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines, totalSize] = await Promise.all([
        caninesRepository.getCaninesOnSale(filters, sort, { page, size }),
        caninesRepository.getCaninesOnSaleTotalSize(filters),
    ]);

    return {
        data: canines.map(convertCanine),
        pagination: { totalSize, page: page, pageSize: size },
    };
};

export const getCaninesProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const caninesProps = await caninesRepository.getCaninesProps(filters);

    return caninesProps.map(convertCanineProps);
};

export const getCaninesConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    caninesRepository.getCaninesConnections(filters);

export const getCanines = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedCanines(filters.lockedOn, filters, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
