import { useTranslation } from 'react-i18next';

import st from './Pagination.module.scss';

const Pagination = ({
    currentPage,
    setCurrentPage,
    totalPages,
}: {
    currentPage: number;
    setCurrentPage: (page: number) => void;
    totalPages: number | undefined;
}) => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });

    const handlePrevPage = () => {
        const newPage = Math.max(currentPage - 1, 1);
        setCurrentPage(newPage);
    };

    const handleNextPage = () => {
        if (totalPages) {
            const newPage = Math.min(currentPage + 1, totalPages);
            setCurrentPage(newPage);
        }
    };

    return (
        <div className={st.pagination}>
            <button
                className={`${st.pageButton} landing-hero-primary-btn-event`}
                onClick={handlePrevPage}
                disabled={currentPage === 1}
                type="button"
            >
                {t('common.previous')}
            </button>
            <span>{`Page ${' '}  ${currentPage}  of  ${totalPages}`}</span>
            <button
                className={`${st.pageButton} landing-hero-primary-btn-event`}
                onClick={handleNextPage}
                disabled={currentPage === totalPages || totalPages === 0}
                type="button"
            >
                {t('common.next')}
            </button>
        </div>
    );
};

export default Pagination;
