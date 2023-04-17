import { useRecoilState, useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import filtersAtom, { Filters } from '../state/filters';
import paginationAtom from '../state/pagination';
import useQueryParam, { TUseQueryParams } from './useQueryParam';

function useFilters<K extends keyof Filters>(paramName: K): TUseQueryParams<Filters[K]> {
    const [filters, setFilters] = useRecoilState(filtersAtom);
    const setPagination = useSetRecoilState(paginationAtom);

    const { currentParam, handleChangeParam } = useQueryParam(paramName, filters, setFilters);

    const onChange = useEffectiveCallback((value) => {
        handleChangeParam(value);
        setPagination({ page: 1 });
    });

    return { currentParam, handleChangeParam: onChange };
}

export default useFilters;
