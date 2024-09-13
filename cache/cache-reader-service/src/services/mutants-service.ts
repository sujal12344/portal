import type { External, Internal, Paged, Pagination, Sort } from '../types';
import mutantsRepository from '../repository/mutants-repository';
import { calculateRarity } from '../domain/ducks'; // TODO: turtles
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';
import { UserMutantsFilters } from '../types/mutants-api';

const convertMutantProps = (mutantProps: Internal.MutantProps): External.MutantProps => ({
    assetId: mutantProps.assetId,
    oldRarity: mutantProps.generation === 'J' ? 100 : calculateRarity(mutantProps.mutantsWithSameGenotype),
    rarity: mutantProps.generation === 'J' ? 100 : calculateRarity(mutantProps.mutantsWithSameGenesTemplate),
    canBreed: !mutantProps.offspring,
    offspring: mutantProps.offspring,
    parents: mutantProps.parents,
    issueNumber: mutantProps.issueNumber,
    achievements: mutantProps.achievements,
    genotype: mutantProps.genotype,
    productivity: mutantProps.productivity,
    description: mutantProps.description,
});

const convertMutant = (mutant: Internal.MutantEntity): External.MutantEntity => ({
    ...convertMutantProps(mutant),
    assetId: mutant.assetId,
    issueHeight: mutant.issueHeight,
    createdAt: mutant.createdAt,
    issuer: mutant.issuer,
    name: mutant.name,
    originTransactionId: mutant.originTransactionId,
    type: mutant.type,
    owner: mutant.owner,
    exists: mutant.owner !== '' && mutant.excluded !== true,
    auction: mutant.auction,
    connections: mutant.connections,
    locks: mutant.locks,
    description: mutant.description,
});

export const getAllMutants = async () => {
    const allMutants = await mutantsRepository.getAllMutants();
    if (!allMutants) {
        throw new NotFoundException(`Mutants cannot be found`);
    }
    return allMutants;
};

export const getOneMutant = async (assetId: string) => {
    const [mutant] = await mutantsRepository.getMutants([assetId]);
    if (!mutant) {
        throw new NotFoundException(`Mutant with assetId ${assetId} cannot be found`);
    }

    return convertMutant(mutant);
};

export const getUsersMutants = async (
    address: string,
    filters?: UserMutantsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants, totalSize] = await Promise.all([
        mutantsRepository.getUsersMutants(address, filters, sort, { page, size }),
        mutantsRepository.getUsersMutantsTotalSize(address, filters),
    ]);

    return {
        data: mutants.map(convertMutant),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getLockedMutants = async (
    dApps: string[],
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.MutantEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants, totalSize] = await Promise.all([
        mutantsRepository.getLockedMutants(dApps, filters, sort, { page, size }),
        mutantsRepository.getLockedMutantsTotalSize(dApps, filters),
    ]);

    return {
        data: mutants.map(convertMutant),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getMutantsOnSale = async (
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.MutantEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants, totalSize] = await Promise.all([
        mutantsRepository.getMutantsOnSale(filters, sort, { page, size }),
        mutantsRepository.getMutantsOnSaleTotalSize(filters),
    ]);

    return {
        data: mutants.map(convertMutant),
        pagination: { totalSize, page: page, pageSize: size },
    };
};

export const getMutantsProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const mutantsProps = await mutantsRepository.getMutantsProps(filters);

    return mutantsProps.map(convertMutantProps);
};

export const getMutantsConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    mutantsRepository.getMutantsConnections(filters);

export const getMutants = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.MutantEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedMutants(filters.lockedOn, filters, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
