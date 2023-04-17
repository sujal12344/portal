import { SyntheticEvent } from 'react';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import usePagination from './usePagination';

const ITEMS_PER_PAGE = 10;

type TUsePaginationData = {
    currentPage: number;
    startPosition: number;
    endPosition: number;
    pagesNumber: number;
    handlePrevPageClick: (event: SyntheticEvent) => void;
    handleNextPageClick: (event: SyntheticEvent) => void;
    handleOnPageClick: (num: number, event: SyntheticEvent) => void;
};

const usePaginationData = (itemsLength: number): TUsePaginationData => {
    const { currentParam: currentPage = 1, handleChangeParam: setPage } = usePagination('page');

    const startPosition = (currentPage - 1) * ITEMS_PER_PAGE;

    const handlePrevPageClick = useEffectiveCallback((event) => {
        event.preventDefault();
        setPage(Number(currentPage) - 1);
    });

    const handleNextPageClick = useEffectiveCallback((event) => {
        event.preventDefault();
        setPage(Number(currentPage) + 1);
    });

    const handleOnPageClick = useEffectiveCallback((num, event) => {
        event.preventDefault();
        setPage(num);
    });

    return {
        currentPage,
        startPosition,
        endPosition: startPosition + ITEMS_PER_PAGE,
        pagesNumber: Math.ceil(itemsLength / ITEMS_PER_PAGE),
        handlePrevPageClick,
        handleNextPageClick,
        handleOnPageClick,
    };
};

export default usePaginationData;
