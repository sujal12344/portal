import React from 'react';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

import gray from 'highcharts/themes/gray';

import st from './Chart.module.css';

interface IVolumeChart {
    volumeData: Array<[number, number]>;
}

const Chart: React.FC<IVolumeChart> = ({ volumeData }) => {
    const options = {
        chart: {
            type: 'line',
            backgroundColor: '#242c3d',
            borderRadius: 12,
            reflow: true,
        },
        plotOptions: {
            series: {
                color: 'white',
            },
        },
        title: {
            text: 'Assets Volume',
        },
        xAxis: {
            type: 'datetime',
            labels: {
                format: '{value:%m-%d}',
            },
        },
        yAxis: {
            title: {
                text: 'Volume($)',
            },
        },
        credits: {
            enabled: false,
        },
        series: [
            {
                name: 'Volume($)',
                data: volumeData,
            },
        ],
    };
    gray(Highcharts);
    return (
        <div className={`${st.container} pool-item-event`}>
            <HighchartsReact
                highcharts={Highcharts}
                options={options}
                containerProps={{ style: { height: '100%', width: '100%', display: 'block', overflow: 'hidden' } }}
            />
        </div>
    );
};

export default Chart;
