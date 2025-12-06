import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks';
import NotFoundException from '../exceptions/NotFoundException';
import bullsRepository from '../repository/bulls-repository';
import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';

const convertBullProps = (bullProps: Internal.AnimalProps): External.AnimalProps => ({
    assetId: bullProps.assetId,
    rarity: bullProps.generation === 'J' ? 100 : calculateRarity(bullProps.animalWithSameGenesTemplate),
    canBreed: bullProps.canBreed,
    offspring: bullProps.offspring,
    parents: bullProps.parents,
    issueNumber: bullProps.issueNumber,
    achievements: bullProps.achievements,
    genotype: bullProps.genotype,
    productivity: bullProps.productivity,
    basePower: bullProps.basePower,
    farmingPower: bullProps.farmingPower,
});

const convertBull = (bull: Internal.AnimalEntity): External.AnimalEntity => ({
    ...convertBullProps(bull),
    assetId: bull.assetId,
    issueHeight: bull.issueHeight,
    createdAt: bull.createdAt,
    issuer: bull.issuer,
    name: bull.name,
    originTransactionId: bull.originTransactionId,
    type: bull.type,
    owner: bull.owner,
    exists: bull.owner !== '' && bull.excluded !== true,
    auction: bull.auction,
    connections: bull.connections,
    locks: bull.locks,
});

export const getOneBull = async (assetId: string) => {
    const [bull] = await bullsRepository.getBulls([assetId]);
    if (!bull) {
        throw new NotFoundException(`Bull with assetId ${assetId} cannot be found`);
    }

    return convertBull(bull as unknown as Internal.AnimalEntity);
};

export const getUsersBulls = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [bulls] = await Promise.all([bullsRepository.getUsersBulls(address, filters, sort, { page, size })]);

    return {
        data: bulls[0].data.map(convertBull),
        pagination: { totalSize: bulls[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedBulls = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [bulls] = await Promise.all([bullsRepository.getLockedBulls(dApps, sort, { page, size })]);
    return {
        data: bulls[0].data.map(convertBull),
        pagination: { totalSize: bulls[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getBullsOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [bulls] = await Promise.all([bullsRepository.getBullsOnSale(sort, { page, size })]);

    return {
        data: bulls[0].data.map(convertBull),
        pagination: { totalSize: bulls[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getBullsProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const bullsProps = await bullsRepository.getBullsProps(filters);

    return bullsProps.map(convertBullProps);
};

export const getBullsConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    bullsRepository.getBullsConnections(filters);

export const getBulls = async (
    filters: UserAnimalsFilters,
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedBulls(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
