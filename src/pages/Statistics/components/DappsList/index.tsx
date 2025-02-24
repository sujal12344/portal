import { FC, useState, ChangeEvent, useEffect } from 'react';

import { capitalize } from '$shared/utils';

import useDappsList from '../../hooks/useDappsList';
import TotalItem from '../TotalItem';
import st from './DappsList.module.scss';
import useWindowSize from '$/hooks/useWindowSize';
import { useTranslation } from 'react-i18next';

const DappsList: FC = () => {
    const { data: dapps = {} } = useDappsList();
    const { t } = useTranslation();
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const { isMobile } = useWindowSize();
    const ITEMS_PER_PAGE = isMobile ? 4 : 12;
    const formatDappTitle = (title: string) => {
        let newTitle = title.replaceAll('_', ' ').toLowerCase();
        newTitle = newTitle
            .split(' ')
            .map((word) => capitalize(word))
            .join(' ');
        return newTitle;
    };

    const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1); // Reset to first page after search
    };

    const filteredDapps = Object.entries(dapps).filter(([key, value]) => {
        const formattedKey = formatDappTitle(key).toLowerCase();
        const formattedValue = typeof value === 'string' ? value.toLowerCase() : value.join(' ').toLowerCase();
        const searchTermLower = searchTerm.toLowerCase();
        return formattedKey.includes(searchTermLower) || formattedValue.includes(searchTermLower);
    });

    const paginatedDapps = filteredDapps
        .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
        .map(([key, value]) => {
            const formattedValue = Array.isArray(value) ? value.join(', ') : value;
            return [key, formattedValue];
        });

    const totalPages = Math.ceil(filteredDapps.length / ITEMS_PER_PAGE);

    return (
        <div className={!isMobile ? st.mainContainer : st.mobileContainer}>
            <input
                type="text"
                placeholder="Search Dapps"
                value={searchTerm}
                onChange={handleSearchChange}
                className={st.searchInput}
            />
            {paginatedDapps.map(([key, value]) => (
                <TotalItem key={key} title={formatDappTitle(key)} value={value} className={st.item} />
            ))}
            <div className={st.pagination}>
                <button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                >
                    {t('common.previous')}
                </button>
                <span>{`Page ${currentPage} of ${totalPages}`}</span>
                <button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                >
                    {t('common.next')}
                </button>
            </div>
        </div>
    );
};

export default DappsList;
