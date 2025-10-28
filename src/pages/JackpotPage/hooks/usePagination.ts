import { useCallback, useEffect, useMemo, useState } from 'react';

interface UsePaginationProps {
    totalItems: number;
    itemsPerPage: number;
}

interface UsePaginationReturn {
    currentPage: number;
    currentItems: number[];
    setCurrentPage: (page: number) => void;
    resetPage: () => void;
}

export function usePagination({ totalItems, itemsPerPage }: UsePaginationProps): UsePaginationReturn {
    const [currentPage, setCurrentPage] = useState(1);

    const currentItems = useMemo(() => {
        const indexOfLastItem = currentPage * itemsPerPage;
        const indexOfFirstItem = indexOfLastItem - itemsPerPage;
        return [indexOfFirstItem, indexOfLastItem];
    }, [currentPage, itemsPerPage]);

    useEffect(() => {
        if (itemsPerPage <= 0) return;
        const maxPage = Math.ceil(totalItems / itemsPerPage);
        if (currentPage > maxPage && maxPage > 0) {
            setCurrentPage(1);
        }
    }, [totalItems, itemsPerPage, currentPage]);

    const resetPage = useCallback(() => {
        setCurrentPage(1);
    }, []);

    return {
        currentPage,
        currentItems,
        setCurrentPage,
        resetPage,
    };
}
