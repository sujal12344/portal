import { FC, useState, ChangeEvent } from 'react';

import { capitalize } from '$shared/utils';

import useDappsList from '../../hooks/useDappsList';
import TotalItem from './TotalItem';
import st from './DappsList.module.scss';

const ITEMS_PER_PAGE = 10;

const DappsList: FC = () => {
    const { data: dapps = {} } = useDappsList();
    const [currentPage, setCurrentPage] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredDapps = Object.values(dapps).flatMap((item) =>
        Object.entries(item).filter(([key]) => formatDappTitle(key).toLowerCase().includes(searchTerm.toLowerCase())),
    );

    const paginatedDapps = filteredDapps.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

    const totalPages = Math.ceil(filteredDapps.length / ITEMS_PER_PAGE);

    return (
        <div className={st.mainContainer}>
            <input
                type="text"
                placeholder="Search Dapps"
                value={searchTerm}
                onChange={handleSearchChange}
                className={st.searchInput}
            />
            {paginatedDapps.map(([key, value]) => (
                <TotalItem key={key} title={formatDappTitle(key)} value={value} />
            ))}
            <div className={st.pagination}>
                <button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                >
                    Previous
                </button>
                <span>{`Page ${currentPage} of ${totalPages}`}</span>
                <button
                    className={st.pageButton}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default DappsList;
