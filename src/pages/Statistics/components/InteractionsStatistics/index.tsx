import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';
import useInteractions from '../../hooks/useInteractions';
import { filterByDatePeriod, filterBySearchTerm, formatDappTitle, timePeriodTitle } from '../../utils';
import { ADDRESS } from '$shared/constants';
import { getEnv } from '$shared/utils';
import StatisticsFilters from '../StatisticsFilters';
import { DuckInteractions } from '$shared/types/statistics';
import Spinner from '$/components/common/Spinner';

type InteractionsStatisticsProps = {
    dApp: string;
    count: number;
    dAppName: string;
};

const InteractionsStatistics: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { data: interactionsData } = useInteractions();
    const NODE_ENV = getEnv();
    const env = String(NODE_ENV).toUpperCase();
    const title = timePeriodTitle(t);

    if (!interactionsData) return <Spinner>{t('common.loading')}</Spinner>;
    const itemListByTime: DuckInteractions = filterByDatePeriod(interactionsData);
    const itemListGrouped = Object.values(
        [...itemListByTime.simpleInteractions, ...itemListByTime.methodCounts].reduce(
            (acc, item) => {
                const entry = Object.entries(ADDRESS[env]).find(([, value]) => value === item.dApp);
                const key = entry?.[0] || item.dApp;

                if (!acc[key]) {
                    acc[key] = { dApp: item.dApp, count: 0, dAppName: key };
                }
                acc[key].count += item.count;
                return acc;
            },
            {} as Record<string, { dApp: string; count: number; dAppName: string }>,
        ),
    );

    const itemList = filterBySearchTerm(itemListGrouped) as InteractionsStatisticsProps[];
    return (
        <div className={st.container}>
            <StatisticsFilters placeholder="Search dApps" filterByTimePeriod />
            <h2 className={st.label}>{title}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                {itemList.map((item) => (
                    <div key={item.dApp} className="xmas-bg-slight-lighter">
                        <TotalItem key={item.dApp} title={formatDappTitle(item.dAppName)} value={String(item.count)} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default InteractionsStatistics;
