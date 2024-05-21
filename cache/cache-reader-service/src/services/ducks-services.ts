import type { External, Internal, Paged, Pagination, Sort, UserDucksFilters } from '../types';
import ducksRepository from '../repository/ducks-repository';
import { calculateRarity } from '../domain/ducks';
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';
import { getMyRentedDucks } from '../services/rental-ducks-services';

const convertDuckProps = (duckProps: Internal.DuckProps): External.DuckProps => ({
    assetId: duckProps.assetId,
    oldRarity: duckProps.generation === 'J' ? 100 : calculateRarity(duckProps.ducksWithSameGenotype),
    rarity: duckProps.generation === 'J' ? 100 : calculateRarity(duckProps.ducksWithSameGenesTemplate),
    canBreed: !duckProps.offspring && duckProps.generation !== 'J',
    offspring: duckProps.offspring,
    parents: duckProps.parents,
    issueNumber: duckProps.issueNumber,
    achievements: duckProps.achievements,
    grownFrom: duckProps.grownFrom,
    genotype: duckProps.genotype,
    productivity: duckProps.productivity,
    basePower: duckProps.basePower,
    veggBasePower: duckProps.veggBasePower,
});

const convertDuck = (duck: Internal.DuckEntity): External.DuckEntity => ({
    ...convertDuckProps(duck),
    assetId: duck.assetId,
    issueHeight: duck.issueHeight,
    createdAt: duck.createdAt,
    issuer: duck.issuer,
    name: duck.name,
    originTransactionId: duck.originTransactionId,
    type: duck.type,
    owner: duck.owner,
    exists: duck.owner !== '' && duck.excluded !== true,
    auction: duck.auction,
    connections: duck.connections,
    locks: duck.locks,
});

export const getOneDuck = async (assetId: string) => {
    const [duck] = await ducksRepository.getDucks([assetId]);

    if (!duck) {
        throw new NotFoundException(`Duck with assetId ${assetId} cannot be found`);
    }

    return convertDuck(duck);
};

export const getUsersDucks = async (
    address: string,
    filters?: UserDucksFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    if (filters.rentedByMe) {
        return getMyRentedDucks(address) as any;
    }

    const { page, size } = withFallbackPaging(pagination);
    const [ducks, totalSize] = await Promise.all([
        ducksRepository.getUsersDucks(address, filters, sort, { page, size }),
        ducksRepository.getUsersDucksTotalSize(address, filters),
    ]);
    return {
        data: ducks.map(convertDuck),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getLockedDucks = async (
    dApps: string[],
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.DuckEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks, totalSize] = await Promise.all([
        ducksRepository.getLockedDucks(dApps, filters, sort, { page, size }),
        ducksRepository.getLockedDucksTotalSize(dApps, filters),
    ]);

    return {
        data: ducks.map(convertDuck),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getDucksOnSale = async (
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.DuckEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks, totalSize] = await Promise.all([
        ducksRepository.getDucksOnSale(filters, sort, { page, size }),
        ducksRepository.getDucksOnSaleTotalSize(filters),
    ]);

    return {
        data: ducks.map(convertDuck),
        pagination: { totalSize, page: page, pageSize: size },
    };
};

export const getDucksProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const ducksProps = await ducksRepository.getDucksProps(filters);

    return ducksProps.map(convertDuckProps);
};

export const getDucksConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    ducksRepository.getDucksConnections(filters);

export const getDucks = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.DuckEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedDucks(filters.lockedOn, filters, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
