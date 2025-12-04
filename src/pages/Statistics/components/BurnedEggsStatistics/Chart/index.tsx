import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import gray from 'highcharts/themes/gray';
import { toEggs } from '$shared/domain/amounts';
import { useTranslation } from 'react-i18next';
import { useDailyTopUp } from '$/hooks/duck/useDailyTopUp';

import { useDailyBurnedEggs } from '$/hooks/burned-eggs/useBurnedEggs';
import st from './Chart.module.scss';
import { getChartData } from '$/pages/Statistics/utils';

gray(Highcharts);

function formatData(data: { key: string; value: number }[], isBurned: Boolean): [number, number][] {
    const pattern = isBurned ? /BURN_(\d+)/ : /TOPUP_(\d+)/;
    return data
        .reverse()
        .map(({ key, value }) => {
            const match = key.match(pattern);
            if (!match) return null;
            const daysAgo = parseInt(match[1], 10) - 1;
            const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

            return [date.getTime(), toEggs(value as integer)];
        })
        .filter((d): d is [number, number] => Array.isArray(d))
        .sort((a, b) => b[0] - a[0]);
}

const BurnedNFTChart: React.FC = () => {
    const { data: dailyBurned } = useDailyBurnedEggs();
    const { data: dailyTopUp = [] } = useDailyTopUp();
    const burnedData = formatData(dailyBurned || [], true);
    const topUpData = formatData(dailyTopUp || [], false);
    const { t } = useTranslation('StatisticsPage');
    const { chartBgColor, chartPlotBgColor } = getChartData();

    const options: Highcharts.Options = {
        chart: {
            type: 'line',
            backgroundColor: chartBgColor,
            plotBackgroundColor: chartPlotBgColor,
            borderRadius: 12,
            reflow: true,
        },
        title: {
            text: t('burned.eggs_burned_daily'),
            style: {
                color: '#ffffff',
            },
        },
        xAxis: {
            type: 'datetime',
            labels: {
                format: '{value:%b %d}',
                style: { color: '#ccc' },
            },
            reversed: false,
            title: {
                text: t('burned.date'),
                style: { color: '#ccc' },
            },
        },
        yAxis: {
            title: {
                text: t('burned.burned_eggs'),
                style: { color: '#ccc' },
            },
            labels: {
                style: { color: '#ccc' },
            },
        },
        series: [
            {
                name: t('burned.burned_eggs'),
                data: burnedData,
                color: '#ffffff',
                type: 'line',
            },
            {
                name: t('burned.topup_eggs'),
                data: topUpData,
                color: '#f00',
                type: 'line',
            },
        ],
        credits: {
            enabled: false,
        },
    };

    return (
        <div className={`${st.container} pool-item-event`}>
            <HighchartsReact
                highcharts={Highcharts}
                options={options}
                containerProps={{ style: { height: '100%', width: '100%', display: 'block' } }}
            />
        </div>
    );
};

export default BurnedNFTChart;
