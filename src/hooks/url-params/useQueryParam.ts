import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { SetterOrUpdater } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

export interface TUseQueryParams<V> {
    currentParam: V;
    handleChangeParam: (value: V) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function useQueryParam<Params extends Record<string, any>, P extends string & keyof Params>(
    paramName: P,
    filters: Params,
    setFilters: SetterOrUpdater<Params>,
): TUseQueryParams<Params[P]> {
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

    return { currentParam, handleChangeParam };
}

export default useQueryParam;
