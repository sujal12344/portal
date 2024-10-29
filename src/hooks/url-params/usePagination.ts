import { useMemo, type SyntheticEvent } from 'react';
import { useRecoilState, type RecoilState } from 'recoil';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import useQueryParam from './useQueryParam';

type TUsePaginationData<T> = {
    itemsOnPage: T[];
    currentPage: number;
    pagesNumber: number;
    prevPage: (event: SyntheticEvent) => void;
    nextPage: (event: SyntheticEvent) => void;
    goTo: (num: number, event: SyntheticEvent) => void;
};

const usePagination = <T, Pagination extends { page: number }>(
    items: T[],
    paginationAtom: RecoilState<Pagination>,
    { itemsPerPage = 16 }: { itemsPerPage?: number },
): TUsePaginationData<T> => {
    const [pages, setPages] = useRecoilState(paginationAtom);
    const { currentParam: currentPage = 1, handleChangeParam: setPage } = useQueryParam('page', pages, setPages);

    const startPosition = (currentPage - 1) * itemsPerPage;
    const endPosition = startPosition + itemsPerPage;
    const totalItems = items.length;

    const itemsOnPage = useMemo(() => items.slice(startPosition, endPosition), [endPosition, items, startPosition]);

    const prevPage = useEffectiveCallback((event) => {
        event.preventDefault();
        setPage(Number(currentPage) - 1);
    });

    const nextPage = useEffectiveCallback((event) => {
        event.preventDefault();
        setPage(Number(currentPage) + 1);
    });

    const goTo = useEffectiveCallback((num, event) => {
        event.preventDefault();
        setPage(num);
    });

    return {
        itemsOnPage,
        currentPage,
        pagesNumber: Math.ceil(totalItems / itemsPerPage),
        prevPage,
        nextPage,
        goTo,
    };
};

export default usePagination;
