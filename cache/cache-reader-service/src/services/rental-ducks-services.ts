import { withFallbackPaging } from '../domain/api';
import rentalDucksRepository from '../repository/rental-ducks-repository';
import type { Internal, Paged, Pagination, RentalDucksFilters, Sort } from '../types';

export const getRentalDucks = async (
    filter?: RentalDucksFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.RentalDuck>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks] = await Promise.all([rentalDucksRepository.getDucks(filter, { page, size }, sort)]);

    return {
        data: ducks[0].data,
        pagination: { totalSize: ducks[0].metadata[0]?.totalCount ?? 0, page, pageSize: size },
    };
};

export const getOneRentalDuck = async (duckId: string): Promise<{ entity: Internal.RentalDuck }> => {
    const entity = await rentalDucksRepository.getOneDuck(duckId);

    return { entity };
};

export const getMyRentedDucks = async (address: string): Promise<Paged<Internal.RentalDuck>> => {
    const ducks = await rentalDucksRepository.getMyRentedDucks(address);

    return { data: ducks, pagination: { totalSize: ducks.length, page: 1, pageSize: ducks.length } };
};
