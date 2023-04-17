import type { AxiosError } from 'axios';

const isAxiosError = <R>(e: unknown): e is AxiosError<R> => typeof e === 'object' && e !== null && 'isAxiosError' in e;

// eslint-disable-next-line import/prefer-default-export
export const axiosErrorHandler = <ResponseType, ReturnType>(
    e: unknown,
    handler: (response: AxiosError<ResponseType>) => ReturnType,
    nextHandler?: (e: unknown) => ReturnType,
): ReturnType | undefined => (isAxiosError<ResponseType>(e) ? handler(e) : nextHandler?.(e));
