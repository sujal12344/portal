import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks'; // TODO: eagles
import NotFoundException from '../exceptions/NotFoundException';
import eaglesRepository from '../repository/eagles-repository';
import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';

const convertEagleProps = (eagleProps: Internal.AnimalProps): External.AnimalProps => ({
    assetId: eagleProps.assetId,
    rarity: eagleProps.generation === 'J' ? 100 : calculateRarity(eagleProps.animalWithSameGenesTemplate),
    canBreed: !eagleProps.offspring && eagleProps.generation !== 'J',
    offspring: eagleProps.offspring,
    parents: eagleProps.parents,
    issueNumber: eagleProps.issueNumber,
    achievements: eagleProps.achievements,
    genotype: eagleProps.genotype,
    productivity: eagleProps.productivity,
    basePower: eagleProps.basePower,
    farmingPower: eagleProps.farmingPower,
});

const convertEagle = (eagle: Internal.AnimalEntity): External.AnimalEntity => ({
    ...convertEagleProps(eagle),
    assetId: eagle.assetId,
    issueHeight: eagle.issueHeight,
    createdAt: eagle.createdAt,
    issuer: eagle.issuer,
    name: eagle.name,
    originTransactionId: eagle.originTransactionId,
    type: eagle.type,
    owner: eagle.owner,
    exists: eagle.owner !== '' && eagle.excluded !== true,
    auction: eagle.auction,
    connections: eagle.connections,
    locks: eagle.locks,
});

export const getOneEagle = async (assetId: string) => {
    const [eagle] = await eaglesRepository.getEagles([assetId]);
    if (!eagle) {
        throw new NotFoundException(`Eagle with assetId ${assetId} cannot be found`);
    }

    return convertEagle(eagle as unknown as Internal.AnimalEntity);
};

export const getUsersEagles = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [eagles] = await Promise.all([eaglesRepository.getUsersEagles(address, filters, sort, { page, size })]);

    return {
        data: eagles[0].data.map(convertEagle),
        pagination: { totalSize: eagles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedEagles = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [eagles] = await Promise.all([eaglesRepository.getLockedEagles(dApps, sort, { page, size })]);
    return {
        data: eagles[0].data.map(convertEagle),
        pagination: { totalSize: eagles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getEaglesOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [eagles] = await Promise.all([eaglesRepository.getEaglesOnSale(sort, { page, size })]);

    return {
        data: eagles[0].data.map(convertEagle),
        pagination: { totalSize: eagles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getEaglesProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const eaglesProps = await eaglesRepository.getEaglesProps(filters);

    return eaglesProps.map(convertEagleProps);
};

export const getEaglesConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    eaglesRepository.getEaglesConnections(filters);

export const getEagles = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedEagles(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
