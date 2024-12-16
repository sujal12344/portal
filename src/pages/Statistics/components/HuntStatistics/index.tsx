import { FC } from 'react';
import { useTranslation } from 'react-i18next';
// import dayjs from 'dayjs';

import { AdminHuntCaughtEggsStatsForCalendar } from '$/types/duck';

import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import useHuntOpenedEggs from '../../hooks/useHuntOpenedEggs';
import Chart from './Chart';
import st from './Statistics.module.css';

const HuntStatistics: FC = () => {
    const { t } = useTranslation();
    const { data: huntOpenedEggs = [] } = useHuntOpenedEggs();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const getCountByDate = (array: AdminHuntCaughtEggsStatsForCalendar[], filterDate?: Date) => {
        const countArray = array
            .filter((item) => (filterDate ? new Date(item.date).getTime() >= filterDate.getTime() : true))
            .map((hunt) => hunt.count);
        return countArray.reduce((acc, val) => acc + val, 0);
    };

    const allTimeCount = getCountByDate(huntOpenedEggs);
    const lastMonthCount = getCountByDate(huntOpenedEggs, thirtyDaysAgo);
    const lastPayment = huntOpenedEggs[huntOpenedEggs.length - 1]?.count || 0;

    const dataForChart: Array<[number, number]> = [];
    huntOpenedEggs.forEach((hunt) => {
        const date = new Date(hunt.date);
        const count = hunt.count;
        dataForChart.push([date.getTime(), count]);
    });
    return (
        <div className={st.container}>
            <h2 className={st.label}>{t('statistics.total_item.hunt_opened_eggs')}</h2>
            <div className={st.totals}>
                <TotalItem title={t('statistics.all_time')} value={allTimeCount.toFixed(0)} />
                <TotalItem title={t('statistics.last_month')} value={lastMonthCount.toFixed(0)} />
                <TotalItem title={t('statistics.hunt.last_payment')} value={String(lastPayment)} />
            </div>
            <div className={st.main}>
                <Chart huntOpenedEggs={dataForChart} />
            </div>
        </div>
    );
};

export default HuntStatistics;
