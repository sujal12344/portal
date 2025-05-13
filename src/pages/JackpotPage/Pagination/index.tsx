import React from 'react';
import styles from './Pagination.module.scss';

interface PaginationProps {
    itemsPerPage: number;
    totalItems: number;
    setCurrentPage: (pageNumber: number) => void;
    currentPage: number;
}

const Pagination: React.FC<PaginationProps> = ({ itemsPerPage, totalItems, setCurrentPage, currentPage }) => {
    const pageNumbers: number[] = [];
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    return (
        <nav className={styles.paginationContainer} aria-label="Pagination">
            <ul className={styles.pagination}>
                {currentPage > 1 && (
                    <li className={styles.pageItem}>
                        <button
                            title="Previous page"
                            type="button"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                            className={styles.pageLink}
                            aria-label="Go to previous page"
                        >
                            &laquo;
                        </button>
                    </li>
                )}

                {pageNumbers.map((number) => (
                    <li key={`page-${number}`} className={styles.pageItem}>
                        <button
                            title={`Page ${number}`}
                            type="button"
                            disabled={currentPage === number}
                            onClick={() => setCurrentPage(number)}
                            className={`${styles.pageLink} ${currentPage === number ? styles.active : ''}`}
                            aria-label={`Page ${number}`}
                            aria-current={currentPage === number ? 'page' : undefined}
                        >
                            {number}
                        </button>
                    </li>
                ))}

                {currentPage < pageNumbers.length && (
                    <li className={styles.pageItem}>
                        <button
                            title="Next page"
                            type="button"
                            disabled={currentPage === pageNumbers.length}
                            onClick={() => setCurrentPage(currentPage + 1)}
                            className={styles.pageLink}
                            aria-label="Go to next page"
                        >
                            &raquo;
                        </button>
                    </li>
                )}
            </ul>
        </nav>
    );
};

export default Pagination;
