import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { SetterOrUpdater } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { Filters } from '../state/filters';
import { Pagination } from '../state/pagination';
import { Sorts } from '../state/sorts';

export interface TUseQueryParams<V> {
    currentParam: V;
    handleChangeParam: (value: V) => void;
}

function useQueryParam(
    paramName: string,
    filters: Filters | Sorts | Pagination,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setFilters: SetterOrUpdater<any>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): TUseQueryParams<any> & { handleChangeParams: (params: { [key: string]: string }) => void } {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();

    const currentParam = filters[paramName];

    const updateUrl = useEffectiveCallback((url, value, paramName) => {
        if (value != null) {
            if (Array.isArray(value)) {
                if (value.length) {
                    url.delete(paramName);
                } else {
                    url.set(paramName, '');
                }

                value.forEach((item) => {
                    url.append(paramName, item);
                });
            } else {
                url.set(paramName, value);
            }
        } else {
            url.delete(paramName);
        }
    });

    const handleChangeParam = useEffectiveCallback((value) => {
        const url = new URLSearchParams(search);

        updateUrl(url, value, paramName);

        setFilters((oldFilters) => ({ ...oldFilters, [paramName]: value }));
        navigate(`${pathname}?${url.toString()}`, { replace: true });
    });

    const handleChangeParams = useEffectiveCallback((params: { [key: string]: string }) => {
        const url = new URLSearchParams(search);

        Object.entries(params).forEach(([key, value]) => {
            updateUrl(url, value, key);
        });

        setFilters((oldFilters) => ({ ...oldFilters, ...params }));
        navigate(`${pathname}?${url.toString()}`, { replace: true });
    });

    const initializeState = useEffectiveCallback(() => {
        const url = new URLSearchParams(search);
        if (url.has(paramName)) {
            setFilters((oldFilters) => {
                const val = url.get(paramName);

                if (val === 'true' || val === 'false') {
                    return { ...oldFilters, [paramName]: val === 'true' };
                }

                if (Array.isArray(oldFilters[paramName])) {
                    if (val !== '') {
                        return { ...oldFilters, [paramName]: url.getAll(paramName) };
                    }

                    return { ...oldFilters, [paramName]: [] };
                }

                return { ...oldFilters, [paramName]: val };
            });
        }
    });

    useEffect(initializeState, [initializeState]);

    return { currentParam, handleChangeParam, handleChangeParams };
}

export default useQueryParam;
