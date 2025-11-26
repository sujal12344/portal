import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useFarmStats from '$/hooks/farms/useFarmStats';

import st from '../../Statistics.module.scss';
import TotalItem from '../TotalItem';

const FarmStatistics: FC = () => {
    const { t } = useTranslation('StatisticsPage');
    const { data: farmStatsList = [] } = useFarmStats();
    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('farm-stats.title')}</h2>
            <div className={`${st.totals} xmas-bg-dark`}>
                {farmStatsList.map((farmStats, i) => (
                    <div key={`${farmStats.getId()}_${i + 1}`} className="xmas-bg-slight-lighter">
                        <TotalItem title={farmStats.getId()} value={`${farmStats.count || 0}`} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FarmStatistics;
