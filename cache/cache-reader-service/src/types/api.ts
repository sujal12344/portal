export type SortDirection = 'ASC' | 'DESC';

export type Pagination = {
    page: number;
    size: number;
};

export type Sort = `${string}:${SortDirection}` | Array<`${string}:${SortDirection}`>;

export interface PaginationInfo {
    totalSize: number;
    page: number;
    pageSize: number;
}

export interface Paged<E> {
    data: E[];
    error?: Error;
    pagination: PaginationInfo;
}
