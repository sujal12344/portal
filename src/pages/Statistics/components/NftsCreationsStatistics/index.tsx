import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';

import st from '../../Statistics.module.scss';
import useNftsCreations from '../../hooks/useNftCreations';
import TotalItem from '../TotalItem';
import { NftsCreation } from '$shared/types/statistics';
import { ADDRESS } from '$shared/constants';
import { getEnv } from '$shared/utils';
import StatisticsFilters from '../StatisticsFilters';
import useWindowSize from '$/hooks/useWindowSize';
import { useLocation } from 'react-router';
import { filterByDatePeriod, filteredAndSortedDapps, formatDappTitle, timePeriodTitle } from '../../utils';
import Pagination from '../Pagination';
import Spinner from '$/components/common/Spinner';

const NftsCreationsStatistics: FC = () => {
    const { t } = useTranslation(['StatisticsPage', 'translations'], { nsMode: 'fallback' });
    const { data: nftsCreationData } = useNftsCreations();
    const NODE_ENV = getEnv();
    const [currentPage, setCurrentPage] = useState(1);
    const location = useLocation();
    const env = String(NODE_ENV).toUpperCase();
    const title = timePeriodTitle(t);

    const { isMobile } = useWindowSize();
    const ITEMS_PER_PAGE = isMobile ? 2 : 6;

    if (!nftsCreationData) return <Spinner>{t('common.loading')}</Spinner>;

    const itemListByTime = filterByDatePeriod(nftsCreationData);
    const groupedByDApp = itemListByTime.reduce(
        (acc, item) => {
            const entry = Object.entries(ADDRESS[env]).find(([, value]) => value === item.dApp);
            const key = entry?.[0] || item.dApp;

            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(item);
            return acc;
        },
        {} as Record<string, NftsCreation[]>,
    );
    const itemList = filteredAndSortedDapps(groupedByDApp, location);

    const paginatedDapps = itemList
        .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
        .map(([key, value]) => {
            return [key, value as NftsCreation[]] as [string, NftsCreation[]];
        });

    const totalPages = Math.ceil(itemList.length / ITEMS_PER_PAGE);

    return (
        <div className={st.container}>
            <StatisticsFilters
                sortOptArr={['name', 'amount']}
                filterOptArr={['incubator', 'breeder', 'rebirth']}
                placeholder="Search dApps or Methods"
                filterByTimePeriod
            />
            <p className={st.infoText}>{t('hint.nfts_creations')}</p>
            <h2 className={st.label}>{title}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                {paginatedDapps.map(([dAppKey, items]) => (
                    <div key={dAppKey} className="xmas-bg-slight-lighter">
                        <h6 className={st.h6}>{formatDappTitle(dAppKey)}</h6>
                        {items.map((item) => (
                            <TotalItem key={item.functionName} title={item.functionName} value={String(item.count)} />
                        ))}
                    </div>
                ))}
            </div>
            <Pagination currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} />
        </div>
    );
};

export default NftsCreationsStatistics;
