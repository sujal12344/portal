import type { Request } from 'express';
import type { ParsedQs } from 'qs';

import type { Pagination, Sort } from '$shared/types';

const isString = (val: unknown): val is string => typeof val === 'string';

export const parseStringArray = (query: string | ParsedQs | Array<string | ParsedQs>): string[] => {
    if (typeof query === 'string') {
        return [query];
    }
    if (Array.isArray(query)) {
        return query.filter(isString);
    }

    return [];
};

export const parseNumber = (query: string | ParsedQs | Array<string | ParsedQs>): number | undefined => {
    if (Array.isArray(query)) {
        return parseNumber(query[0]);
    }

    if (typeof query === 'object') {
        return;
    }
    const num = +query;

    if (isNaN(num)) {
        return;
    }

    return num;
};

export const err = (e: any): { message: string } | undefined => {
    if (!e) {
        return;
    }
    if (typeof e === 'string') {
        return { message: e };
    }
    return {
        ...e,
        message: e.message,
    };
};

export const parseSort = (request: Request): Sort => {
    const sort = parseStringArray(request.query.sort);

    return sort.map((item) => (item.includes(':') ? item : `${item}:ASC`)) as Sort;
};

export const parsePagination = (request: Request): Pagination => {
    const page = parseNumber(request.query.page);
    const size = parseNumber(request.query.size);

    return {
        page,
        size,
    };
};

export const parseDetails = (request: Request): boolean => {
    const details = request.query.details;
    if (typeof details === 'string') {
        return details.toLowerCase() == 'true';
    }
    return true;
};

export const parseBooleanString = (request: Request, queryString: string): boolean => {
    const query = request.query[queryString];
    if (typeof query === 'string') {
        return query.toLowerCase() == 'true';
    }
    return true;
};

export const parseUnlocked = (request: Request): boolean => {
    const unlocked = request.query.unlocked;
    if (typeof unlocked === 'string') {
        return unlocked.toLowerCase() === 'true';
    }
    return true;
};

export const parseBoolean = (query: string | ParsedQs | Array<string | ParsedQs>): boolean => {
    if (typeof query === 'string') {
        return query.toLocaleLowerCase() === 'true';
    }

    return !!query;
};
