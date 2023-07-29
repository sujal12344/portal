import type { Internal, External, Sort, UserTurtlesFilters, Pagination, Paged } from '../types';
import turtlesRepository from '../repository/turtles-repository';
import { calculateRarity } from '../domain/ducks'; // TODO: turtles
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';

const convertTurtleProps = (turtleProps: Internal.TurtleProps): External.TurtleProps => ({
    assetId: turtleProps.assetId,
    oldRarity: turtleProps.generation === 'J' ? 100 : calculateRarity(turtleProps.turtlesWithSameGenotype),
    rarity: turtleProps.generation === 'J' ? 100 : calculateRarity(turtleProps.turtlesWithSameGenesTemplate),
    canBreed: !turtleProps.offspring,
    offspring: turtleProps.offspring,
    parents: turtleProps.parents,
    issueNumber: turtleProps.issueNumber,
    achievements: turtleProps.achievements,
    genotype: turtleProps.genotype,
    productivity: turtleProps.productivity,
});

const convertTurtle = (turtle: Internal.TurtleEntity): External.TurtleEntity => ({
    ...convertTurtleProps(turtle),
    assetId: turtle.assetId,
    issueHeight: turtle.issueHeight,
    createdAt: turtle.createdAt,
    issuer: turtle.issuer,
    name: turtle.name,
    originTransactionId: turtle.originTransactionId,
    type: turtle.type,
    owner: turtle.owner,
    exists: turtle.owner !== '' && turtle.excluded !== true,
    auction: turtle.auction,
    connections: turtle.connections,
    locks: turtle.locks,
});

export const getOneTurtle = async (assetId: string) => {
    const [turtle] = await turtlesRepository.getTurtles([assetId]);
    if (!turtle) {
        throw new NotFoundException(`Turtle with assetId ${assetId} cannot be found`);
    }

    return convertTurtle(turtle);
};

export const getUsersTurtles = async (
    address: string,
    filters?: UserTurtlesFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles, totalSize] = await Promise.all([
        turtlesRepository.getUsersTurtles(address, filters, sort, { page, size }),
        turtlesRepository.getUsersTurtlesTotalSize(address, filters),
    ]);

    return {
        data: turtles.map(convertTurtle),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getLockedTurtles = async (
    dApps: string[],
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.TurtleEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles, totalSize] = await Promise.all([
        turtlesRepository.getLockedTurtles(dApps, filters, sort, { page, size }),
        turtlesRepository.getLockedTurtlesTotalSize(dApps, filters),
    ]);

    return {
        data: turtles.map(convertTurtle),
        pagination: { totalSize, page, pageSize: size },
    };
};

export const getTurtlesOnSale = async (
    filters?: {},
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.TurtleEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles, totalSize] = await Promise.all([
        turtlesRepository.getTurtlesOnSale(filters, sort, { page, size }),
        turtlesRepository.getTurtlesOnSaleTotalSize(filters),
    ]);

    return {
        data: turtles.map(convertTurtle),
        pagination: { totalSize, page: page, pageSize: size },
    };
};

export const getTurtlesProps = async (filters: { assetIds?: string[]; lockedOn?: string }) => {
    const turtlesProps = await turtlesRepository.getTurtlesProps(filters);

    return turtlesProps.map(convertTurtleProps);
};

export const getTurtlesConnections = async (filters: { assetIds?: string[]; lockedOn?: string }) =>
    turtlesRepository.getTurtlesConnections(filters);

export const getTurtles = async (
    filters: { lockedOn?: string[] },
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.TurtleEntity>> => {
    const { page, size } = withFallbackPaging(pagination);

    if (filters.lockedOn?.length) {
        return getLockedTurtles(filters.lockedOn, filters, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
