import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import st from './Statistics.module.css';
import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import Chart from '../Chart';
import useCharts from '../../hooks/useCharts';
import useTotalValues from '../../hooks/useTotalValues';
import useTotalValuesLastMonth from '../../hooks/useTotalValuesLastMonth';
import useTotalValuesTRTL from '../../hooks/useTotalValuesTRTL';
import useTotalValuesLastMonthTRTL from '../../hooks/useTotalValuesLastMonthTRTL';
import useChartsTRTL from '../../hooks/useChartsTRTL';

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
    const {
        data: timeSeriesDataTRTL = {
            breedings: [],
            hatches: [],
            rebirths: [],
        },
    } = useChartsTRTL();
    const { data: totalValues = defaultValues } = useTotalValues();
    const { data: totalValuesLastMonth = defaultValues } = useTotalValuesLastMonth();
    const { data: totalValuesTrtl = defaultValues } = useTotalValuesTRTL();
    const { data: totalValuesLastMonthTrtl = defaultValues } = useTotalValuesLastMonthTRTL();

    return (
        <div className={st.container}>
            <h2 className={st.label}>All Time</h2>
            <div className={st.totals}>
                <TotalItem title={t('statistics.total_item.rebirths')} value={String(totalValues.rebirthsCount)} />
                <TotalItem title={t('statistics.total_item.hatches')} value={String(totalValues.hatchesCount)} />
                <TotalItem title={t('statistics.total_item.breeding')} value={String(totalValues.breedingCount)} />
                <TotalItem
                    title={t('statistics.total_item.rebirths_trtl')}
                    value={String(totalValuesTrtl.rebirthsCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.hatches_trtl')}
                    value={String(totalValuesTrtl.hatchesCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.breeding_trtl')}
                    value={String(totalValuesTrtl.breedingCount)}
                />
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
                <TotalItem
                    title={t('statistics.total_item.rebirths_trtl')}
                    value={String(totalValuesLastMonthTrtl.rebirthsCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.hatches_trtl')}
                    value={String(totalValuesLastMonthTrtl.hatchesCount)}
                />
                <TotalItem
                    title={t('statistics.total_item.breeding_trtl')}
                    value={String(totalValuesLastMonthTrtl.breedingCount)}
                />
            </div>
            <div className={st.main}>
                <Chart timeSeriesData={timeSeriesData} timeSeriesDataTRTL={timeSeriesDataTRTL} />
            </div>
        </div>
    );
};

export default Statistics;
