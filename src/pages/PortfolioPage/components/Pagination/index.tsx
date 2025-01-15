import React from 'react';
import cn from 'classnames';

import st from './Pagination.module.scss';

interface PaginationProps {
    currentPage: number;
    onPageChange: (page: number) => void;
    totalItems: number;
    itemsPerPage: number;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, onPageChange, totalItems, itemsPerPage }) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    const getPageNumbers = (): Array<number | string> => {
        const pages: Array<number | string> = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            pages.push(1);

            if (currentPage > 3) pages.push('...');

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            if (currentPage < totalPages - 2) pages.push('...');

            pages.push(totalPages);
        }

        return pages;
    };

    const pageNumbers = getPageNumbers();

    if (pageNumbers.length <= 1) return null;

    return (
        <div className={st.mainContainer}>
            <button
                type="button"
                onClick={() => onPageChange(1)}
                disabled={currentPage === 1}
                aria-label="First page"
                className={cn(st.button, 'portfolio-pagination-event')}
            >
                «
            </button>
            <button
                type="button"
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className={cn(st.button, 'portfolio-pagination-event')}
            >
                ‹
            </button>

            {pageNumbers.map((page) =>
                typeof page === 'number' ? (
                    <button
                        className={cn(
                            st.button,
                            { [st.activeButton]: currentPage === page },
                            { 'portfolio-pagination-event': currentPage !== page },
                        )}
                        type="button"
                        key={page}
                        onClick={() => onPageChange(page)}
                        disabled={page === currentPage}
                        aria-label={`Go to page ${page}`}
                    >
                        {page}
                    </button>
                ) : (
                    <span key={page}>...</span>
                ),
            )}

            <button
                type="button"
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                aria-label="Next page"
                className={cn(st.button, 'portfolio-pagination-event')}
            >
                ›
            </button>
            <button
                type="button"
                onClick={() => onPageChange(totalPages)}
                disabled={currentPage === totalPages}
                aria-label="Last page"
                className={cn(st.button, 'portfolio-pagination-event')}
            >
                »
            </button>
        </div>
    );
};

export default Pagination;
