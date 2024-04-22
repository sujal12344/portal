import type { ParsedQs } from 'qs';
import type { Response } from 'express';
import type { Model, PipelineStage } from 'mongoose';

import type { Pagination, PaginationInfo, Sort } from '../types';

const hasDirection = (field: string | ParsedQs): boolean =>
    field.toString().includes(':ASC') || field.toString().includes(':DESC');

export const isSort = (field: ParsedQs[string]): field is Sort => {
    if (Array.isArray(field)) {
        return (field as string[]).every(hasDirection);
    }
    return hasDirection(field);
};

export const totalSizeOf = async (model: Model<any>, pipeline?: PipelineStage[]): Promise<number> => {
    if (pipeline) {
        const res = await model.aggregate([...pipeline, { $count: 'totalSize' }]).exec();
        if (res.length === 0) {
            return 0;
        }
        const [{ totalSize }] = res;
        return totalSize;
    }
    return await model.count().exec();
};

export const err = (e: any) => {
    return {
        ...e,
        message: e.message ?? 'Unknown error',
    };
};

export const withFallbackPaging = (
    pagination: Pagination,
    { defaultPage, defaultPageSize }: { defaultPage?: number; defaultPageSize?: number } = {},
): Pagination => ({
    page: pagination.page ?? defaultPage ?? 1,
    size: pagination.size ?? defaultPageSize ?? 16,
});

export const apiResolver = async <R>(
    resolver: () => Promise<R>,
    successHandler: (data: R) => any,
    errorHandler: (error: any) => any,
    response: Response,
) => {
    try {
        const data = await resolver();

        return response.status(200).json(successHandler(data));
    } catch (e) {
        return response.status(e?.status ?? 500).json(errorHandler(e));
    }
};

export const apiListResolver = async <E>(
    resolver: () => Promise<{ data: E[]; pagination: PaginationInfo }>,
    response: Response,
) =>
    apiResolver(
        resolver,
        ({ data, pagination }) => {
            const { page, pageSize, totalSize } = pagination ?? {};

            return {
                data,
                pagination: {
                    page: page ?? 1,
                    pageSize: pageSize ?? data.length,
                    totalSize: totalSize ?? data.length,
                },
            };
        },
        (error) => ({ data: [], error: err(error), pagination: { totalSize: 0, pageSize: 0, page: 0 } }),
        response,
    );

export const apiEntityResolver = async <E>(resolver: () => Promise<{ entity: E }>, response: Response) =>
    apiResolver(
        resolver,
        ({ entity }) => ({ entity }),
        (error) => ({ entity: {}, error: err(error) }),
        response,
    );
