import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import useNftStatistics from '../../hooks/useNftStatistics';
import Chart from '../Chart';
import st from './Statistics.module.css';

const Statistics: FC = () => {
    const { t } = useTranslation();
    const { data: nftsStatistics = [] } = useNftStatistics();

    const totalItemsAllTime = nftsStatistics.map((nftStatistic) => ({
        type: nftStatistic.type,
        ...nftStatistic.totalValues,
    }));
    const totalItemsLastMonth = nftsStatistics.map((nftStatistic) => ({
        type: nftStatistic.type,
        ...nftStatistic.totalValuesLastMonth,
    }));
    const timeSeries = nftsStatistics.map((nftStatistic) => ({ type: nftStatistic.type, ...nftStatistic.timeSeries }));
    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('statistics.all_time')}</h2>
            <div className={st.totals}>
                {totalItemsAllTime.map((totalItems) => (
                    <div key={totalItems.type}>
                        <TotalItem
                            title={`${t('statistics.total_item.rebirths')} ${totalItems.type}`}
                            value={String(totalItems.rebirthsCount)}
                        />
                        <TotalItem
                            title={`${t('statistics.total_item.hatches')} ${totalItems.type}`}
                            value={String(totalItems.hatchesCount)}
                        />
                        <TotalItem
                            title={`${t('statistics.total_item.breeding')} ${totalItems.type}`}
                            value={String(totalItems.breedingCount)}
                        />
                    </div>
                ))}
            </div>

            <h2 className={st.label}>{t('statistics.last_month')}</h2>
            <div className={st.totals}>
                {totalItemsLastMonth.map((totalItems) => (
                    <div key={totalItems.type}>
                        <TotalItem
                            title={`${t('statistics.total_item.rebirths')} ${totalItems.type}`}
                            value={String(totalItems.rebirthsCount)}
                        />
                        <TotalItem
                            title={`${t('statistics.total_item.hatches')} ${totalItems.type}`}
                            value={String(totalItems.hatchesCount)}
                        />
                        <TotalItem
                            title={`${t('statistics.total_item.breeding')} ${totalItems.type}`}
                            value={String(totalItems.breedingCount)}
                        />
                    </div>
                ))}
            </div>
            <div className={st.main}>
                <Chart timeSeries={timeSeries} />
            </div>
        </div>
    );
};

export default Statistics;
