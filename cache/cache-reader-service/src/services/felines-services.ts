import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';
import felinesRepository from '../repository/felines-repository';
import { calculateRarity } from '../domain/ducks'; // TODO: felines
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';

const convertFelineProps = (felineProps: Internal.FelineProps): External.AnimalProps => ({
    assetId: felineProps.assetId,
    oldRarity: felineProps.generation === 'J' ? 100 : calculateRarity(felineProps.felinesWithSameGenotype),
    rarity: felineProps.generation === 'J' ? 100 : calculateRarity(felineProps.felinesWithSameGenesTemplate),
    canBreed: !felineProps.offspring,
    offspring: felineProps.offspring,
    parents: felineProps.parents,
    issueNumber: felineProps.issueNumber,
    achievements: felineProps.achievements,
    genotype: felineProps.genotype,
    productivity: felineProps.productivity,
    basePower: felineProps.basePower,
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

    return convertFeline(feline);
};

export const getUsersFelines = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines, totalSize] = await Promise.all([
        felinesRepository.getUsersFelines(address, filters, sort, { page, size }),
        felinesRepository.getUsersFelinesTotalSize(address, filters),
    ]);

    return {
        data: felines.map(convertFeline),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getLockedFelines = async (
    dApps: string[],
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines, totalSize] = await Promise.all([
        felinesRepository.getLockedFelines(dApps, filters, sort, { page, size }),
        felinesRepository.getLockedFelinesTotalSize(dApps, filters),
    ]);

    return {
        data: felines.map(convertFeline),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getFelinesOnSale = async (
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.AnimalEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [felines, totalSize] = await Promise.all([
        felinesRepository.getFelinesOnSale(filters, sort, { page, size }),
        felinesRepository.getFelinesOnSaleTotalSize(filters),
    ]);

    return {
        data: felines.map(convertFeline),
        pagination: { totalSize, page: page, pageSize: size },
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
        return getLockedFelines(filters.lockedOn, filters, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
