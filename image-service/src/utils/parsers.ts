import { ParsedQs } from 'qs';

export const parseBoolean = (query: string | ParsedQs | Array<string | ParsedQs>): boolean => {
    if (typeof query === 'string') {
        return query.toLocaleLowerCase() === 'true';
    }

    return false;
};

export const parseString = (query: string | ParsedQs | Array<string | ParsedQs>): string => {
    if (typeof query === 'string') {
        return query.toUpperCase();
    }

    return '';
};
