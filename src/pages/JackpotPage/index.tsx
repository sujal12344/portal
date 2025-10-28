import { FC, useMemo } from 'react';

import Spinner from '$/components/common/Spinner';
import st from '../Marketplace/smarties/TabOffers/TabOffers.module.scss';
import styles from './JackpotPage.module.scss';
import Pagination from './Pagination';
import { EmptyState, JackpotGrid, JackpotHeader } from './components';
import { ITEMS_PER_PAGE } from './constants';
import { useJackpotData, useJackpotFilters, usePagination } from './hooks';

const JackpotPage: FC = () => {
    const { cards, isLoading, error } = useJackpotData();

    const { filteredCards, searchInput, selectedType, typeOptions, handleSearchChange, handleTypeChange } =
        useJackpotFilters({ cards });

    const { currentPage, currentItems, setCurrentPage, resetPage } = usePagination({
        totalItems: filteredCards.length,
        itemsPerPage: ITEMS_PER_PAGE,
    });

    const currentCards = useMemo(() => {
        const [startIndex, endIndex] = currentItems;
        return filteredCards.slice(startIndex, endIndex);
    }, [filteredCards, currentItems]);

    const handleSearchInputChange = (value: string) => {
        handleSearchChange(value);
        resetPage();
    };

    const handleTypeSelectChange = (value: string) => {
        handleTypeChange(value);
        resetPage();
    };

    if (isLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (error) {
        return (
            <div className={styles.jackpotPageContainer}>
                <div className={styles.errorContainer} role="alert">
                    {error}
                </div>
            </div>
        );
    }

    const showPagination = filteredCards.length > ITEMS_PER_PAGE;

    return (
        <div className={styles.jackpotPageContainer}>
            <JackpotHeader
                searchValue={searchInput}
                selectedType={selectedType}
                typeOptions={typeOptions}
                onSearchChange={handleSearchInputChange}
                onTypeChange={handleTypeSelectChange}
            />

            {currentCards.length > 0 ? (
                <>
                    <JackpotGrid cards={currentCards} />
                    {showPagination && (
                        <Pagination
                            itemsPerPage={ITEMS_PER_PAGE}
                            totalItems={filteredCards.length}
                            setCurrentPage={setCurrentPage}
                            currentPage={currentPage}
                        />
                    )}
                </>
            ) : (
                <EmptyState />
            )}
        </div>
    );
};

export default JackpotPage;
