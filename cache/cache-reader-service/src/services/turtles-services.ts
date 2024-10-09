import type { External, Internal, Paged, Pagination, Sort, UserAnimalsFilters } from '../types';
import turtlesRepository from '../repository/turtles-repository';
import { calculateRarity } from '../domain/ducks'; // TODO: turtles
import { withFallbackPaging } from '../domain/api';
import NotFoundException from '../exceptions/NotFoundException';

const convertTurtleProps = (turtleProps: Internal.TurtleProps): External.TurtleProps => ({
    assetId: turtleProps.assetId,
    canBreed: !turtleProps.offspring && turtleProps.generation !== 'J',
    offspring: turtleProps.offspring,
    parents: turtleProps.parents,
    issueNumber: turtleProps.issueNumber,
    achievements: turtleProps.achievements,
    genotype: turtleProps.genotype,
    productivity: turtleProps.productivity,
    basePower: turtleProps.basePower,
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
    exists: !turtle.excluded,
    auction: turtle.auction,
    connections: turtle.connections,
    locks: turtle.locks,
});

export const getOneTurtle = async (assetId: string) => {
    const [turtle] = await turtlesRepository.getTurtles([assetId]);
    if (!turtle) {
        throw new NotFoundException(`Turtle with assetId ${assetId} cannot be found`);
    }

    return convertTurtle(turtle as unknown as Internal.TurtleEntity);
};

export const getOneTurtleLight = async (assetId: string) => {
    const [turtle] = await turtlesRepository.getTurtlesLight([assetId]);
    if (!turtle) {
        throw new NotFoundException(`Turtle with assetId ${assetId} cannot be found`);
    }

    return convertTurtle(turtle as unknown as Internal.TurtleEntity);
};

export const getUsersTurtles = async (
    address: string,
    filters?: UserAnimalsFilters,
    sort?: Sort,
    pagination?: Pagination,
) => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles] = await Promise.all([turtlesRepository.getUsersTurtles(address, filters, sort, { page, size })]);

    return {
        data: turtles[0].data.map(convertTurtle),
        pagination: { totalSize: turtles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getLockedTurtles = async (
    dApps: string[],
    pagination?: Pagination,
    sort?: Sort,
): Promise<Paged<External.TurtleEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles] = await Promise.all([turtlesRepository.getLockedTurtles(dApps, sort, { page, size })]);

    return {
        data: turtles[0].data.map(convertTurtle),
        pagination: { totalSize: turtles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getTurtlesOnSale = async (pagination?: Pagination, sort?: Sort): Promise<Paged<External.TurtleEntity>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [turtles] = await Promise.all([turtlesRepository.getTurtlesOnSale(sort, { page, size })]);

    return {
        data: turtles[0].data.map(convertTurtle),
        pagination: { totalSize: turtles[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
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
        return getLockedTurtles(filters.lockedOn, { page, size }, sort);
    }

    return { data: [], pagination: { page: 0, pageSize: 0, totalSize: 0 } };
};
