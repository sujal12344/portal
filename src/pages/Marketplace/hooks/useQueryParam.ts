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
    loadChanges: (value: string) => V[];
}

function useQueryParam(
    paramName: string,
    filters: Filters | Sorts | Pagination,
    setFilters: SetterOrUpdater<Sorts>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
): TUseQueryParams<any> {
    const { pathname, search } = useLocation();
    const navigate = useNavigate();

    const currentParam = filters[paramName];

    const handleChangeParam = useEffectiveCallback((value) => {
        const url = new URLSearchParams(search);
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

        setFilters((oldFilters) => ({ ...oldFilters, [paramName]: value }));
        navigate(`${pathname}?${url.toString()}`, { replace: true });
    });

    const loadChanges = useEffectiveCallback((cacheKeyName: string) => {
        const stringList = localStorage.getItem(cacheKeyName);
        const list = stringList ? JSON.parse(stringList) : [];
        return list;
    });

    const initializeState = useEffectiveCallback(() => {
        const url = new URLSearchParams(search);

        if (url.has(paramName)) {
            setFilters((oldFilters) => {
                const val = url.get(paramName);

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

    return { currentParam, handleChangeParam, loadChanges };
}

export default useQueryParam;
