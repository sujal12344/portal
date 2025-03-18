/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo, useRef } from 'react';
import { generatePath } from 'react-router';
import { useNavigate, useLocation, useParams, PathParam } from 'react-router-dom';

import type { ROUTES } from '$/constants';

import useEffectiveCallback from './useEffectiveCallback';

type Routes = (typeof ROUTES)[keyof typeof ROUTES];

type Stringify<Params> = {
    [K in keyof Params]: string;
};

export const useSearchParams = <T extends Record<string, string>>(): { [K in keyof T]: T[K] | null } => {
    const { search } = useLocation();
    const paramObj = useRef(new URLSearchParams(search));

    const invoke = useEffectiveCallback(
        <M extends keyof URLSearchParams>(methodName: M, ...args: Parameters<any>): ReturnType<any> =>
            (paramObj.current[methodName] as any)(...args),
    );

    return useMemo(
        () =>
            new Proxy({} as T, {
                get: (_, p) => invoke('get', p.toString()),
                has: (_, p) => invoke('has', p.toString()),
            }),
        [invoke],
    );
};

export const useSearchParam = (name: string): string | null => useSearchParams()[name];

export const useRouteParams = <T extends Record<string, string>>(): Stringify<T> => {
    return useParams<T>() as unknown as Stringify<T>;
};

export function useGoTo<Route extends Routes>(
    route: Route,
): (params: Record<string, string>, options?: { replace: true }) => void;
export function useGoTo<Route extends Routes>(
    route: Route,
    params: Record<string, string>,
): (options?: { replace: true }) => void;
export function useGoTo<Route extends Routes>(
    route: Route,
    params?: Record<string, string>,
): (paramsOrOptions?: Record<string, string> | { replace: true }, options?: { replace: true }) => void {
    const navigate = useNavigate();

    return useEffectiveCallback((paramsOrOptions, options) => {
        const finalParams =
            (params as { [key in PathParam<Route>]: string | null }) ??
            (paramsOrOptions as { [key in PathParam<Route>]: string | null });
        const finalOptions = params ? paramsOrOptions : options;

        if (finalOptions?.replace) {
            return navigate(generatePath(route, finalParams), { replace: true });
        }
        return navigate(generatePath(route, finalParams));
    });
}
