import { FC } from 'react';
import { useTranslation } from 'react-i18next';
// import dayjs from 'dayjs';

import st from './Statistics.module.css';
import TotalItem from '../../../Pool/components/Statistics/TotalItem';
import useHuntOpenedEggs from '../../hooks/useHuntOpenedEggs';
import Chart from './Chart';

const HuntStatistics: FC = () => {
    const { t } = useTranslation();
    const { data: huntOpenedEggs = [] } = useHuntOpenedEggs();
    const counts = huntOpenedEggs.map((hunt) => hunt.count);
    const total = counts.length === 0 ? 0 : counts.reduce((acc, val) => acc + val);
    const dataForChart: Array<[number, number]> = [];
    huntOpenedEggs.forEach((hunt) => {
        const date = new Date(hunt.date);
        const count = hunt.count;
        dataForChart.push([date.getTime(), count]);
    });
    return (
        <div className={st.container}>
            <h2 className={st.label}>All Time</h2>
            <div className={st.totals}>
                <TotalItem title={t('statistics.total_item.hunt_opened_eggs')} value={total.toFixed(0)} />
            </div>
            <div className={st.main}>
                <Chart huntOpenedEggs={dataForChart} />
            </div>
        </div>
    );
};

export default HuntStatistics;
