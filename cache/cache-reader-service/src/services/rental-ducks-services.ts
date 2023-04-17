import type { Internal, Paged, Pagination, Sort, RentalDucksFilters } from '../types';
import rentalDucksRepository from '../repository/rental-ducks-repository';
import { withFallbackPaging } from '../domain/api';

export const getRentalDucks = async (
    filter?: RentalDucksFilters,
    sort?: Sort,
    pagination?: Pagination,
): Promise<Paged<Internal.RentalDuck>> => {
    const { page, size } = withFallbackPaging(pagination);
    const [ducks, totalSize] = await Promise.all([
        rentalDucksRepository.getDucks(filter, pagination, sort),
        rentalDucksRepository.getDucksTotalSize(filter),
    ]);

    return { data: ducks, pagination: { totalSize, page, pageSize: size } };
};

export const getOneRentalDuck = async (duckId: string): Promise<{ entity: Internal.RentalDuck }> => {
    const entity = await rentalDucksRepository.getOneDuck(duckId);

    return { entity };
};

export const getMyRentedDucks = async (address: string): Promise<Paged<Internal.RentalDuck>> => {
    const ducks = await rentalDucksRepository.getMyRentedDucks(address);

    return { data: ducks, pagination: { totalSize: ducks.length, page: 1, pageSize: ducks.length } };
};
