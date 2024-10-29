import { useRecoilValue, useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { Filters, filtersAtom, filtersAtomSelector } from '../state/filters';
import paginationAtom from '../state/pagination';
import useQueryParam, { TUseQueryParams } from './useQueryParam';

function useFilters<K extends keyof Filters>(paramName: K): TUseQueryParams<Filters[K]> {
    const setFilters = useSetRecoilState(filtersAtom);
    const filters = useRecoilValue(filtersAtomSelector);
    const setPagination = useSetRecoilState(paginationAtom);

    const { currentParam, handleChangeParams } = useQueryParam(paramName, filters, setFilters);

    const onChange = useEffectiveCallback((value) => {
        setPagination({ page: 1 });
        handleChangeParams({
            [paramName]: value,
            page: 1,
        });
    });

    return { currentParam, handleChangeParam: onChange };
}

export default useFilters;
