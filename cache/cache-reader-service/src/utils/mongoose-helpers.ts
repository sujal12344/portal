import type { Pagination, Sort } from '../types';

export const convertSort = (sort: Sort | undefined): Record<string, 1 | -1> => {
    if (!sort) {
        return {};
    }

    return (Array.isArray(sort) ? sort : [sort]).reduce((res, sortString) => {
        const [path, direction] = sortString.split(':');

        return {
            ...res,
            [path]: direction === 'ASC' ? 1 : -1,
        };
    }, {});
};

export const convertPagination = (pagination: Pagination): { skip: number; limit: number } => ({
    skip: (pagination.page - 1) * pagination.size,
    limit: pagination.size,
});
