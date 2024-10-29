import { useRecoilState, useSetRecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import paginationAtom from '../state/pagination';
import sortsAtom, { Sorts } from '../state/sorts';
import useQueryParam, { TUseQueryParams } from './useQueryParam';

function useSorts<K extends keyof Sorts>(paramName: K): TUseQueryParams<Sorts[K]> {
    const [filters, setFilters] = useRecoilState(sortsAtom);
    const setPagination = useSetRecoilState(paginationAtom);

    const { currentParam, handleChangeParam, loadChanges } = useQueryParam(paramName, filters, setFilters);

    const onChange = useEffectiveCallback((value) => {
        handleChangeParam(value);
        setPagination({ page: 1 });
    });

    return { currentParam, handleChangeParam: onChange, loadChanges };
}

export default useSorts;
