import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks';
import NotFoundException from '../exceptions/NotFoundException';
import ducksRepository from '../repository/ducks-repository';
import { getMyRentedDucks } from '../services/rental-ducks-services';
import type { External, Internal, Paged, Pagination, Sort, UserDucksFilters } from '../types';

const convertDuckProps = (duckProps: Internal.DuckProps): External.DuckProps => ({
    assetId: duckProps.assetId,
    oldRarity: duckProps.generation === 'J' ? 100 : calculateRarity(duckProps.animalWithSameGenotype),
    rarity: duckProps.generation === 'J' ? 100 : calculateRarity(duckProps.animalWithSameGenesTemplate),
    canBreed:
        typeof duckProps.isMirroredBreedable === 'boolean'
            ? duckProps.isMirroredBreedable
            : !duckProps.offspring && duckProps.generation !== 'J',
    offspring: duckProps.offspring,
    parents: duckProps.parents,
    issueNumber: duckProps.issueNumber,
    achievements: duckProps.achievements,
    grownFrom: duckProps.grownFrom,
    genotype: duckProps.genotype,
    productivity: duckProps.productivity,
    basePower: duckProps.basePower,
    veggBasePower: duckProps.veggBasePower,
    farmingPower: duckProps.farmingPower,
    veggFarmingPower: duckProps.veggFarmingPower,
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
    const [ducks] = await ducksRepository.getDucks([assetId]);
    if (!ducks) {
        throw new NotFoundException(`Duck with assetId ${assetId} cannot be found`);
    }
    //TODO HOW TO MAKE THIS BETTER WITHOUT THIS CONVERSION
    return convertDuck(ducks as unknown as Internal.DuckEntity);
};

export const getOneDuckLight = async (assetId: string) => {
    const [ducks] = await ducksRepository.getDucksLight([assetId]);
    if (!ducks) {
        throw new NotFoundException(`Duck with assetId ${assetId} cannot be found`);
    }
    //TODO HOW TO MAKE THIS BETTER WITHOUT THIS CONVERSION
    return convertDuck(ducks as unknown as Internal.DuckEntity);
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
    const [ducks] = await Promise.all([ducksRepository.getUsersDucks(address, filters, sort, { page, size })]);
    return {
        data: ducks[0].data.map(convertDuck),
        pagination: { totalSize: ducks[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedDucks = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.DuckEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks] = await Promise.all([ducksRepository.getLockedDucks(dApps, sort, { page, size })]);

    return {
        data: ducks[0].data.map(convertDuck),
        pagination: { totalSize: ducks[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getDucksOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.DuckEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks] = await Promise.all([ducksRepository.getDucksOnSale(sort, { page, size })]);

    return {
        data: ducks[0].data.map(convertDuck),
        pagination: { totalSize: ducks[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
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
        return getLockedDucks(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
