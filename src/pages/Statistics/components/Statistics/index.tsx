import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import useNftStatistics from '../../hooks/useNftStatistics';
import Chart from '../Chart';
import st from './Statistics.module.css';

const Statistics: FC = () => {
    const { t } = useTranslation();
    const { data: nftsStatistics = [] } = useNftStatistics();

    const typeMapping: { [key: string]: string } = {
        TRTL: 'Turtle',
        DUCK: 'Duck',
        CANI: 'Canine',
        FELI: 'Feline',
        MTNT: 'Mutant',
    };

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
            <div className={st.animalGrid}>
                {totalItemsAllTime.map((totalItems) => (
                    <div key={totalItems.type} className={st.animalCard}>
                        <h3 className={st.animalTitle}>{typeMapping[totalItems.type]}</h3>
                        <TotalItem
                            title={t('statistics.total_item.rebirths')}
                            value={String(totalItems.rebirthsCount)}
                        />
                        <TotalItem title={t('statistics.total_item.hatches')} value={String(totalItems.hatchesCount)} />
                        <TotalItem
                            title={t('statistics.total_item.breeding')}
                            value={String(totalItems.breedingCount)}
                        />
                    </div>
                ))}
            </div>

            <h2 className={st.label}>{t('statistics.last_month')}</h2>
            <div className={st.animalGrid}>
                {totalItemsLastMonth.map((totalItems) => (
                    <div key={totalItems.type} className={st.animalCard}>
                        <h3 className={st.animalTitle}>{typeMapping[totalItems.type]}</h3>
                        <TotalItem
                            title={t('statistics.total_item.rebirths')}
                            value={String(totalItems.rebirthsCount)}
                        />
                        <TotalItem title={t('statistics.total_item.hatches')} value={String(totalItems.hatchesCount)} />
                        <TotalItem
                            title={t('statistics.total_item.breeding')}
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
