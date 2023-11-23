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
    const options = {
        title: {
            text: 'Breeding - Hatches - Rebirths',
        },
        xAxis: {
            categories: timeSeriesData.map((entry) => dayjs(entry.date).format('MMM D')),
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
                data: timeSeriesData.map((entry) => entry.breedingCount),
                color: 'var(--color-yellow)',
            },
            {
                name: 'Hatches',
                data: timeSeriesData.map((entry) => entry.hatchesCount || 0),
                color: 'var(--color-light-blue)',
            },
            {
                name: 'Rebirths',
                data: timeSeriesData.map((entry) => entry.rebirthsCount || 0),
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
