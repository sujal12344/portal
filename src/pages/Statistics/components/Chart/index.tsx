import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import dayjs from 'dayjs';

import gray from 'highcharts/themes/gray';

import { StatisticsTimeSeriesResult } from '$shared/types/cache-api';

import st from './Chart.module.css';

interface IVolumeChart {
    timeSeriesData: StatisticsTimeSeriesResult;
}

const Chart: React.FC<IVolumeChart> = ({ timeSeriesData }) => {
    const categories = new Set<string>();
    Object.keys(timeSeriesData).forEach((key) => {
        timeSeriesData[key].forEach((entry) => {
            categories.add(entry.date);
        });
    });

    const options = {
        title: {
            text: 'Breeding - Hatches - Rebirths',
        },
        xAxis: {
            categories: Array.from(categories)
                .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
                .map((d: string) => dayjs(d).format('MMM D YYYY')),
            gridLineWidth: 1,
            gridLineColor: '#404654',
        },
        yAxis: {
            gridLineWidth: 0,

            title: {
                text: 'Count',
            },
        },
        chart: {
            type: 'spline',
            backgroundColor: '#242c3d',
            borderRadius: 12,
            reflow: true,
            zoomType: 'x',
        },
        plotOptions: {
            series: {
                color: 'white',
                type: 'spline',
            },
        },
        credits: {
            enabled: false,
        },
        series: [
            {
                name: 'Breedings',
                data: timeSeriesData.breedings?.map((entry) => entry.count || 0),
                color: 'var(--color-yellow)',
            },
            {
                name: 'Hatches',
                data: timeSeriesData.hatches.map((entry) => entry.count || 0),
                color: 'var(--color-light-blue)',
            },
            {
                name: 'Rebirths',
                data: timeSeriesData.rebirths.map((entry) => entry.count || 0),
                color: 'var(--color-pink)',
            },
        ],
    };
    gray(Highcharts);
    return (
        <div className={st.container}>
            <HighchartsReact
                highcharts={Highcharts}
                options={options}
                containerProps={{ style: { height: '100%', width: '100%', display: 'block', overflow: 'hidden' } }}
            />
        </div>
    );
};

export default Chart;
