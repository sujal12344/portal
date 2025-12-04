import dayjs from 'dayjs';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import React from 'react';

import gray from 'highcharts/themes/gray';

import st from './Chart.module.scss';
import { MarketplaceDailyStatistics } from '$shared/types/cache-api';
import { TFunction } from 'react-i18next';
import { getChartData } from '$/pages/Statistics/utils';

interface ChartProps {
    data: MarketplaceDailyStatistics[];
    t: TFunction<'translation', undefined>;
    conversor: { [key: string]: string };
}

const Chart: React.FC<ChartProps> = ({ data, t, conversor }) => {
    const allDatesSet = new Set<string>();
    const seriesData: Record<string, Record<string, number>> = {};

    const TYPE_COLORS: Record<string, string> = {
        ARTEFACT: 'var(--color-yellow)',
        TRTL: 'var(--color-green)',
        EAGL: 'var(--color-blue)',
        MTNT: 'var(--color-orange)',
        DUCK: 'var(--color-pink)',
        FELI: 'var(--color-red)',
        MANTLE: 'var(--color-purple)',
        CANI: 'var(--color-cyan)',
    };

    for (const entry of data) {
        const { type, data: points } = entry;
        if (!type) continue;
        seriesData[type] = {};
        for (const { date, count } of points) {
            seriesData[type][date] = count;
            allDatesSet.add(date);
        }
    }

    const allDatesSorted = Array.from(allDatesSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

    const categories = allDatesSorted.map((d) => dayjs(d).format('DD/MM/YYYY'));
    const { chartBgColor, chartGridColor, chartPlotBgColor } = getChartData();

    const highchartsSeries = Object.entries(seriesData).map(([type, dateMap]) => {
        const seriesPoints = allDatesSorted.map((date) => dateMap[date] ?? 0);
        const tKey = conversor[type] as string;
        const itemKey = `animals.${tKey.toLowerCase()}s`;
        let itemName = t(itemKey);

        if (itemKey === itemName) {
            itemName = t(`marketplace.${tKey}`);
        }
        return {
            type: 'spline' as const,
            name: itemName,
            data: seriesPoints,
            color: TYPE_COLORS[type] ?? undefined,
        };
    });

    const options: Highcharts.Options = {
        title: {
            text: t('marketplace.chart_title'),
        },
        xAxis: {
            type: 'datetime',
            categories,
            gridLineWidth: 1,
            gridLineColor: chartGridColor,
        },
        yAxis: {
            gridLineWidth: 0,
            title: {
                text: t('common.count'),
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
            },
        },
        credits: {
            enabled: false,
        },
        series: highchartsSeries,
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
