import { FC, useState } from 'react';
import useDappsList from '../../hooks/useDappsList';
import { useTranslation } from 'react-i18next';
import useWindowSize from '$/hooks/useWindowSize';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';
import Pagination from '../Pagination';
import StatisticsFilters from '../StatisticsFilters';
import { useLocation } from 'react-router-dom';
import { filteredAndSortedDapps, formatDappTitle } from '../../utils';

const DappsList: FC = () => {
    const { data: dapps = {} } = useDappsList();
    const { t } = useTranslation();
    const [currentPage, setCurrentPage] = useState(1);
    const location = useLocation();

    const { isMobile } = useWindowSize();
    const ITEMS_PER_PAGE = isMobile ? 4 : 12;

    const itemList = filteredAndSortedDapps(dapps, location);
    const paginatedDapps = itemList
        .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
        .map(([key, value]) => {
            const formattedValue = Array.isArray(value) ? value.join(', ') : value;
            return [key, formattedValue];
        });

    const totalPages = Math.ceil(itemList.length / ITEMS_PER_PAGE);

    return (
        <div className={st.container}>
            <StatisticsFilters
                sortOptArr={['name', 'address']}
                filterOptArr={['incubator', 'breeder', 'farming', 'rebirth']}
                placeholder="Search dApps"
            />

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
