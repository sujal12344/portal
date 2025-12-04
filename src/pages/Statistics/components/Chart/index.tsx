import dayjs from 'dayjs';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import React from 'react';

import gray from 'highcharts/themes/gray';

import { TimeSeriesResultItem } from '$shared/types/cache-api';

import st from './Chart.module.scss';
import { getChartData } from '../../utils';

interface ITimeSeriesStatistic {
    hatches: TimeSeriesResultItem[];
    rebirths: TimeSeriesResultItem[];
    breedings: TimeSeriesResultItem[];
    type: string;
}

interface IVolumeChart {
    timeSeries: ITimeSeriesStatistic[];
}

interface AnimalSerie {
    name: string;
    data: number[];
    color?: string;
}

const Chart: React.FC<IVolumeChart> = ({ timeSeries }) => {
    const { chartBgColor, chartGridColor, chartPlotBgColor } = getChartData();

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

    const getTimeSeriesItemResult = (timeSeriesData, key) =>
        yearDates.map((date) => timeSeriesData[key].find((a) => a.date === date) || { date, count: 0 });

    const getColor = (): string => {
        const randomColor = Math.floor(Math.random() * 16777215);
        return `#${randomColor.toString(16).padStart(6, '0')}`;
    };

    let series: AnimalSerie[] = [];

    timeSeries.forEach((currentAnimalTimeSeries) => {
        const { type } = currentAnimalTimeSeries;
        const animalBreedings = {
            name: `Breedings ${type}`,
            animalTimeSeries: getTimeSeriesItemResult(currentAnimalTimeSeries, 'breedings'),
        };
        const animalHatches = {
            name: `Hatches ${type}`,
            animalTimeSeries: getTimeSeriesItemResult(currentAnimalTimeSeries, 'hatches'),
        };
        const animalRebirths = {
            name: `Rebirths ${type}`,
            animalTimeSeries: getTimeSeriesItemResult(currentAnimalTimeSeries, 'rebirths'),
        };

        series = series.concat([
            {
                name: animalBreedings.name,
                data: animalBreedings.animalTimeSeries.map((entry) => entry.count || 0),
                color: getColor(),
            },
            {
                name: animalHatches.name,
                data: animalHatches.animalTimeSeries.map((entry) => entry.count || 0),
                color: getColor(),
            },
            {
                name: animalRebirths.name,
                data: animalRebirths.animalTimeSeries.map((entry) => entry.count || 0),
                color: getColor(),
            },
        ]);
    });

    const options = {
        title: {
            text: 'Breeding - Hatches - Rebirths',
        },
        xAxis: {
            categories: sorted,
            gridLineWidth: 1,
            gridLineColor: chartGridColor,
        },
        yAxis: {
            gridLineWidth: 0,
            title: {
                text: 'Count',
            },
        },
        chart: {
            type: 'spline',
            backgroundColor: chartBgColor,
            plotBackgroundColor: chartPlotBgColor,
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
        series,
    };
    gray(Highcharts);
    return (
        <div className={st.container}>
            <HighchartsReact
                highcharts={Highcharts}
                options={options}
                containerProps={{
                    style: {
                        height: '100%',
                        width: '100%',
                        display: 'block',
                        overflow: 'hidden',
                    },
                }}
            />
        </div>
    );
};

export default Chart;
