import { FC, useState, ChangeEvent, useMemo } from 'react';
import useDappsList from '../../hooks/useDappsList';
import { useTranslation } from 'react-i18next';
import useWindowSize from '$/hooks/useWindowSize';

import { capitalize } from '$shared/utils';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';
import Pagination from '../Pagination';

type SortOption = 'name' | 'address';
type FilterOption = 'all' | 'incubator' | 'breeder';

const DappsList: FC = () => {
    const { data: dapps = {} } = useDappsList();
    const { t } = useTranslation();
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('name');
    const [filterBy, setFilterBy] = useState<FilterOption>('all');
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
        setCurrentPage(1);
    };

    const handleSortChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setSortBy(e.target.value as SortOption);
        setCurrentPage(1);
    };

    const handleFilterChange = (e: ChangeEvent<HTMLSelectElement>) => {
        setFilterBy(e.target.value as FilterOption);
        setCurrentPage(1);
    };

    const filteredAndSortedDapps = useMemo(() => {
        let result = Object.entries(dapps).filter(([key, value]) => {
            const formattedKey = formatDappTitle(key).toLowerCase();
            const formattedValue = typeof value === 'string' ? value.toLowerCase() : value.join(' ').toLowerCase();
            const searchTermLower = searchTerm.toLowerCase();
            return formattedKey.includes(searchTermLower) || formattedValue.includes(searchTermLower);
        });

        if (filterBy !== 'all') {
            result = result.filter(([key]) => {
                const keyLower = key.toLowerCase();
                return keyLower.includes(filterBy.toLowerCase());
            });
        }

        return result.sort((a, b) => {
            if (sortBy === 'name') {
                return formatDappTitle(a[0]).localeCompare(formatDappTitle(b[0]));
            } else {
                const aValue = Array.isArray(a[1]) ? a[1][0] : a[1];
                const bValue = Array.isArray(b[1]) ? b[1][0] : b[1];
                return String(aValue).localeCompare(String(bValue));
            }
        });
    }, [dapps, searchTerm, sortBy, filterBy]);

    const paginatedDapps = filteredAndSortedDapps
        .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
        .map(([key, value]) => {
            const formattedValue = Array.isArray(value) ? value.join(', ') : value;
            return [key, formattedValue];
        });

    const totalPages = Math.ceil(filteredAndSortedDapps.length / ITEMS_PER_PAGE);

    return (
        <div className={st.container}>
            <div className={st.controlsContainer}>
                <input
                    type="text"
                    placeholder="Search Dapps"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    className={st.searchInput}
                />
                <div className={st.selectControls}>
                    <select accessKey="sort" className={st.select} value={sortBy} onChange={handleSortChange}>
                        <option value="name">Sort by Name</option>
                        <option value="address">Sort by Address</option>
                    </select>
                    <select accessKey="filter" className={st.select} value={filterBy} onChange={handleFilterChange}>
                        <option value="all">All Types</option>
                        <option value="incubator">Incubator</option>
                        <option value="breeder">Breeder</option>
                    </select>
                </div>
            </div>

            {paginatedDapps.length > 0 ? (
                <div className={st.totals}>
                    {paginatedDapps.map(([key, value]) => (
                        <TotalItem key={key} title={formatDappTitle(key)} value={value} />
                    ))}
                </div>
            ) : (
                <div className={st.noResults}>No dapps found. Try adjusting your filters.</div>
            )}

            <Pagination currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} />
        </div>
    );
};

export default DappsList;
