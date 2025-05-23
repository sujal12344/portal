import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import gray from 'highcharts/themes/gray';
import { toEggs } from '$shared/domain/amounts';
import { useTranslation } from 'react-i18next';

import { useDailyBurnedEggs } from '$/hooks/burned-eggs/useBurnedEggs';
import st from './Chart.module.scss';

gray(Highcharts);

function formatBurnedData(burnedData: { key: string; value: number }[]): [number, number][] {
    return burnedData
        .reverse()
        .map(({ key, value }) => {
            const match = key.match(/BURN_(\d+)/);
            if (!match) return null;
            const daysAgo = burnedData.length + 2 - parseInt(match[1], 10);
            const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);

            return [date.getTime(), toEggs(value as integer)];
        })
        .filter((d): d is [number, number] => Array.isArray(d))
        .sort((a, b) => b[0] - a[0]);
}

const BurnedNFTChart: React.FC = () => {
    const { data: dailyBurned } = useDailyBurnedEggs();
    const volumeData = formatBurnedData(dailyBurned || []);
    const { t } = useTranslation();

    const options: Highcharts.Options = {
        chart: {
            type: 'line',
            backgroundColor: '#242c3d',
            borderRadius: 12,
            reflow: true,
        },
        title: {
            text: t('statistics.burned.eggs_burned_daily'),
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
                text: t('statistics.burned.date'),
                style: { color: '#ccc' },
            },
        },
        yAxis: {
            title: {
                text: t('statistics.burned.burned_eggs'),
                style: { color: '#ccc' },
            },
            labels: {
                style: { color: '#ccc' },
            },
        },
        series: [
            {
                name: t('statistics.burned.burned_eggs'),
                data: volumeData,
                color: '#ffffff',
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
