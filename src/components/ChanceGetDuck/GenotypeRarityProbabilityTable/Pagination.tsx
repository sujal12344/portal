import { Dispatch, SetStateAction } from 'react';

interface Props {
    totalPages: number;
    currentPage: number;
    setCurrentPage: Dispatch<SetStateAction<number>>;
}

const Pagination = ({ totalPages, currentPage, setCurrentPage }: Props): JSX.Element => {
    const maxVisiblePages = 5;

    const getVisiblePages = () => {
        let start = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        const end = Math.min(totalPages, start + maxVisiblePages - 1);

        if (end - start < maxVisiblePages - 1) {
            start = Math.max(1, end - maxVisiblePages + 1);
        }

        return Array.from({ length: end - start + 1 }, (_, i) => start + i);
    };

    const visiblePages = getVisiblePages();

    return (
        <ul className="pagination">
            {currentPage > 1 && (
                <li onClick={() => setCurrentPage(0)} onKeyUp={() => setCurrentPage(0)} className="action-button-event">
                    ‹‹
                </li>
            )}

            {currentPage > 0 && (
                <li
                    onClick={() => setCurrentPage(currentPage - 1)}
                    onKeyUp={() => setCurrentPage(currentPage - 1)}
                    className="action-button-event"
                >
                    ‹
                </li>
            )}

            {visiblePages.map((num) => (
                <li
                    key={num}
                    onClick={() => setCurrentPage(num - 1)}
                    onKeyUp={() => setCurrentPage(num - 1)}
                    className={currentPage + 1 === num ? 'current' : 'action-button-event'}
                >
                    {num}
                </li>
            ))}

            {currentPage + 1 < totalPages && (
                <li
                    onClick={() => setCurrentPage(currentPage + 1)}
                    onKeyUp={() => setCurrentPage(currentPage + 1)}
                    className="action-button-event"
                >
                    ›
                </li>
            )}

            {currentPage + 1 < totalPages && (
                <li
                    onClick={() => setCurrentPage(totalPages - 1)}
                    onKeyUp={() => setCurrentPage(totalPages - 1)}
                    className="action-button-event"
                >
                    ››
                </li>
            )}
        </ul>
    );
};

export default Pagination;
