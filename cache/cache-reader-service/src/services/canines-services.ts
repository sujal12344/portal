import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks'; // TODO: canines
import NotFoundException from '../exceptions/NotFoundException';
import caninesRepository from '../repository/canines-repository';
import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';

const convertCanineProps = (canineProps: Internal.CanineProps): External.AnimalProps => ({
    assetId: canineProps.assetId,
    rarity: canineProps.generation === 'J' ? 100 : calculateRarity(canineProps.caninesWithSameGenesTemplate),
    canBreed: !canineProps.offspring && canineProps.generation !== 'J',
    offspring: canineProps.offspring,
    parents: canineProps.parents,
    issueNumber: canineProps.issueNumber,
    achievements: canineProps.achievements,
    genotype: canineProps.genotype,
    productivity: canineProps.productivity,
    basePower: canineProps.basePower,
    farmingPower: canineProps.farmingPower,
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

    return convertCanine(canine as unknown as Internal.CanineEntity);
};

export const getUsersCanines = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines] = await Promise.all([caninesRepository.getUsersCanines(address, filters, sort, { page, size })]);

    return {
        data: canines[0].data.map(convertCanine),
        pagination: { totalSize: canines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedCanines = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines] = await Promise.all([caninesRepository.getLockedCanines(dApps, sort, { page, size })]);

    return {
        data: canines[0].data.map(convertCanine),
        pagination: { totalSize: canines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getCaninesOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [canines] = await Promise.all([caninesRepository.getCaninesOnSale(sort, { page, size })]);

    return {
        data: canines[0].data.map(convertCanine),
        pagination: { totalSize: canines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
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
        return getLockedCanines(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
