import dayjs from 'dayjs';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import React from 'react';

import gray from 'highcharts/themes/gray';

import st from './Chart.module.scss';
import { getChartData } from '$/pages/Statistics/utils';

export interface IVolumeHunt {
    huntOpenedEggs: Array<[number, number]>;
}

const Chart: React.FC<IVolumeHunt> = ({ huntOpenedEggs }) => {
    const huntInv = huntOpenedEggs.map((hunt) => hunt[1]);
    const dates = huntOpenedEggs.map((hunt) => dayjs(hunt[0]).format('DD/MM/YYYY'));
    const { chartBgColor, chartGridColor, chartPlotBgColor } = getChartData();

    const options = {
        title: {
            text: 'Opened Eggs',
        },
        xAxis: {
            type: 'datetime',
            categories: dates,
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
            backgroundColor: chartBgColor,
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
                name: 'Opened eggs',
                data: huntInv,
                color: 'var(--color-yellow)',
            },
        ],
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
