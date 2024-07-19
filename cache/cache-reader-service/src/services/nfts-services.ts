import ducksRepository from '../repository/ducks-repository';
import { External, Paged } from '../types';

export const getFarmStats = async (): Promise<Paged<External.FarmStats>> => {
    const farmsStats = await ducksRepository.getFarmStats();
    const result: Paged<External.FarmStats> = {
        data: farmsStats,
        pagination: {
            totalSize: farmsStats.length,
            pageSize: farmsStats.length,
            page: 1,
        },
    };
    return result;
};
