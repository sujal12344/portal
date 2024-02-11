import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import dayjs from 'dayjs';

import gray from 'highcharts/themes/gray';

import { StatisticsTimeSeriesResult } from '$shared/types/cache-api';

import st from './Chart.module.css';

interface IVolumeChart {
    timeSeriesData: StatisticsTimeSeriesResult;
    timeSeriesDataTRTL: StatisticsTimeSeriesResult;
}

const Chart: React.FC<IVolumeChart> = ({ timeSeriesData, timeSeriesDataTRTL }) => {
    function getYearlyDates() {
        const dates: string[] = [];
        for (let i = 0; i <= 366; i++) {
            dates.push(new Date(Date.now() - 1000 * 3600 * (i * 24)).toISOString().split('T')[0]);
        }
        return dates;
    }
    const yearDates = getYearlyDates();
    const sorted = yearDates
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
        .map((d: string) => dayjs(d).format('MMM D YYYY'));

    const breedings = yearDates.map((date) => {
        return timeSeriesData.breedings.find((a) => a.date === date) || { date, count: 0 };
    });
    const hatches = yearDates.map((date) => {
        return timeSeriesData.hatches.find((a) => a.date === date) || { date, count: 0 };
    });
    const rebirths = yearDates.map((date) => {
        return timeSeriesData.rebirths.find((a) => a.date === date) || { date, count: 0 };
    });

    const breedings_trtl = yearDates.map((date) => {
        return timeSeriesDataTRTL.breedings.find((a) => a.date === date) || { date, count: 0 };
    });
    const hatches_trtl = yearDates.map((date) => {
        return timeSeriesDataTRTL.hatches.find((a) => a.date === date) || { date, count: 0 };
    });
    const rebirths_trtl = yearDates.map((date) => {
        return timeSeriesDataTRTL.rebirths.find((a) => a.date === date) || { date, count: 0 };
    });
    const options = {
        title: {
            text: 'Breeding - Hatches - Rebirths (Duck and Turtle)',
        },
        xAxis: {
            categories: sorted,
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
                name: 'Breedings DUCK',
                data: breedings?.map((entry) => entry.count || 0),
                color: 'var(--color-yellow)',
            },
            {
                name: 'Hatches DUCK',
                data: hatches.map((entry) => entry.count || 0),
                color: 'var(--color-light-blue)',
            },
            {
                name: 'Rebirths DUCK',
                data: rebirths.map((entry) => entry.count || 0),
                color: 'var(--color-pink)',
            },
            {
                name: 'Breedings TRTL',
                data: breedings_trtl?.map((entry) => entry.count || 0),
                color: 'var(--color-green)',
            },
            {
                name: 'Hatches TRTL',
                data: hatches_trtl.map((entry) => entry.count || 0),
                color: 'var(--color-black)',
            },
            {
                name: 'Rebirths TRTL',
                data: rebirths_trtl.map((entry) => entry.count || 0),
                color: 'var(--color-orange)',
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
