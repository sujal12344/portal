import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks'; // TODO: felines
import NotFoundException from '../exceptions/NotFoundException';
import felinesRepository from '../repository/felines-repository';
import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';

const convertFelineProps = (felineProps: Internal.FelineProps): External.AnimalProps => ({
    assetId: felineProps.assetId,
    rarity: felineProps.generation === 'J' ? 100 : calculateRarity(felineProps.felinesWithSameGenesTemplate),
    canBreed: !felineProps.offspring && felineProps.generation !== 'J',
    offspring: felineProps.offspring,
    parents: felineProps.parents,
    issueNumber: felineProps.issueNumber,
    achievements: felineProps.achievements,
    genotype: felineProps.genotype,
    productivity: felineProps.productivity,
    basePower: felineProps.basePower,
    farmingPower: felineProps.farmingPower,
});

const convertFeline = (feline: Internal.FelineEntity): External.AnimalEntity => ({
    ...convertFelineProps(feline),
    assetId: feline.assetId,
    issueHeight: feline.issueHeight,
    createdAt: feline.createdAt,
    issuer: feline.issuer,
    name: feline.name,
    originTransactionId: feline.originTransactionId,
    type: feline.type,
    owner: feline.owner,
    exists: feline.owner !== '' && feline.excluded !== true,
    auction: feline.auction,
    connections: feline.connections,
    locks: feline.locks,
});

export const getOneFeline = async (assetId: string) => {
    const [feline] = await felinesRepository.getFelines([assetId]);
    if (!feline) {
        throw new NotFoundException(`Feline with assetId ${assetId} cannot be found`);
    }

    return convertFeline(feline as unknown as Internal.FelineEntity);
};

export const getUsersFelines = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines] = await Promise.all([felinesRepository.getUsersFelines(address, filters, sort, { page, size })]);

    return {
        data: felines[0].data.map(convertFeline),
        pagination: { totalSize: felines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedFelines = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines] = await Promise.all([felinesRepository.getLockedFelines(dApps, sort, { page, size })]);
    return {
        data: felines[0].data.map(convertFeline),
        pagination: { totalSize: felines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getFelinesOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines] = await Promise.all([felinesRepository.getFelinesOnSale(sort, { page, size })]);

    return {
        data: felines[0].data.map(convertFeline),
        pagination: { totalSize: felines[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getFelinesProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const felinesProps = await felinesRepository.getFelinesProps(filters);

    return felinesProps.map(convertFelineProps);
};

export const getFelinesConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    felinesRepository.getFelinesConnections(filters);

export const getFelines = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedFelines(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
