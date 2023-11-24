import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import st from './Statistics.module.css';
import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import Chart from '../Chart';
import useCharts from '../../hooks/useCharts';
import useTotalValues from '../../hooks/useTotalValues';
import useTotalValuesLastMonth from '../../hooks/useTotalValuesLastMonth';

const defaultValues = {
    breedingCount: 0,
    hatchesCount: 0,
    rebirthsCount: 0,
};

const Statistics: FC = () => {
    const { t } = useTranslation();
    const {
        data: timeSeriesData = {
            breedings: [],
            hatches: [],
            rebirths: [],
        },
    } = useCharts();
    const { data: totalValues = defaultValues } = useTotalValues();
    const { data: totalValuesLastMonth = defaultValues } = useTotalValuesLastMonth();

    return (
        <div className={st.container}>
            <h2 className={st.label}>All Time</h2>
            <div className={st.totals}>
                <TotalItem title={t('statistics.total_item.rebirths')} value={String(totalValues.rebirthsCount)} />
                <TotalItem title={t('statistics.total_item.hatches')} value={String(totalValues.hatchesCount)} />
                <TotalItem title={t('statistics.total_item.breeding')} value={String(totalValues.breedingCount)} />
            </div>

            <h2 className={st.label}>Last Month</h2>
            <div className={st.totals}>
                <TotalItem
                    title={t('statistics.total_item.rebirths')}
                    value={String(totalValuesLastMonth.rebirthsCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.hatches')}
                    value={String(totalValuesLastMonth.hatchesCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.breeding')}
                    value={String(totalValuesLastMonth.breedingCount)}
                />
            </div>
            <div className={st.main}>
                <Chart timeSeriesData={timeSeriesData} />
            </div>
        </div>
    );
};

export default Statistics;
