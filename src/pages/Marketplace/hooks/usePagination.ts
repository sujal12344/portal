import { useRecoilState } from 'recoil';

import paginationAtom, { Pagination } from '../state/pagination';
import useQueryParam, { TUseQueryParams } from './useQueryParam';

function usePagination<K extends keyof Pagination>(paramName: K): TUseQueryParams<Pagination[K]> {
    const [pages, setPages] = useRecoilState(paginationAtom);
    const { currentParam, handleChangeParam, loadChanges } = useQueryParam(paramName, pages, setPages);

    return { currentParam, handleChangeParam, loadChanges };
}

export default usePagination;
