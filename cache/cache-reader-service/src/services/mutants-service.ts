import { withFallbackPaging } from '../domain/api';
import { calculateRarity } from '../domain/ducks'; // TODO: turtles
import NotFoundException from '../exceptions/NotFoundException';
import mutantsRepository from '../repository/mutants-repository';
import type { External, Internal, Paged, Pagination, Sort } from '../types';
import { UserMutantsFilters } from '../types/mutants-api';

const convertMutantProps = (mutantProps: Internal.MutantProps): External.MutantProps => ({
    assetId: mutantProps.assetId,
    oldRarity: mutantProps.generation === 'J' ? 100 : calculateRarity(mutantProps.mutantsWithSameGenotype),
    rarity: mutantProps.generation === 'J' ? 100 : calculateRarity(mutantProps.mutantsWithSameGenesTemplate),
    offspring: mutantProps.offspring,
    parents: mutantProps.parents,
    issueNumber: mutantProps.issueNumber,
    achievements: mutantProps.achievements,
    genotype: mutantProps.genotype,
    productivity: mutantProps.productivity,
    basePower: mutantProps.basePower,
    farmingPower: mutantProps.farmingPower,
});

const convertMutant = (mutant: Internal.MutantEntity): External.MutantEntity => ({
    ...convertMutantProps(mutant),
    assetId: mutant.assetId,
    issueHeight: mutant.issueHeight,
    createdAt: mutant.createdAt,
    issuer: mutant.issuer,
    name: mutant.description,
    originTransactionId: mutant.originTransactionId,
    type: mutant.type,
    owner: mutant.owner,
    exists: mutant.owner !== '' && mutant.excluded !== true,
    auction: mutant.auction,
    connections: mutant.connections,
    locks: mutant.locks,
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

    return convertMutant(mutant as unknown as Internal.MutantEntity);
};

export const getUsersMutants = async (
    address: string,
    filters?: UserMutantsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants] = await Promise.all([mutantsRepository.getUsersMutants(address, filters, sort, { page, size })]);

    return {
        data: mutants[0].data.map(convertMutant),
        pagination: { totalSize: mutants[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedMutants = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.MutantEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants] = await Promise.all([mutantsRepository.getLockedMutants(dApps, sort, { page, size })]);

    return {
        data: mutants[0].data.map(convertMutant),
        pagination: { totalSize: mutants[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getMutantsOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.MutantEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [mutants] = await Promise.all([mutantsRepository.getMutantsOnSale(sort, { page, size })]);

    return {
        data: mutants[0].data.map(convertMutant),
        pagination: { totalSize: mutants[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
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
        return getLockedMutants(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
