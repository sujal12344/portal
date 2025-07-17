import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import React from 'react';
import { Spinner } from 'reactstrap';

import gray from 'highcharts/themes/gray';

import st from './Chart.module.css';

interface IVolumeChart {
    volumeData: Array<[number, number]> | Array<[string, number]>;
    children?: React.ReactNode;
}

const Chart: React.FC<IVolumeChart> = ({ volumeData, children }) => {
    // Se a key for string (ex: 'Jan/01'), use categories; se for timestamp, use type: 'datetime'
    const isStringLabel = typeof volumeData?.[0]?.[0] === 'string';

    const categories = isStringLabel ? volumeData.map((item) => item[0] as string) : undefined;
    const data = isStringLabel ? volumeData.map(([, value]) => value) : volumeData;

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
        xAxis: isStringLabel
            ? {
                  categories,
                  labels: { style: { color: '#fff' } },
              }
            : {
                  type: 'datetime',
                  labels: { format: '{value:%m-%d}', style: { color: '#fff' } },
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
                data: data,
            },
        ],
    };
    gray(Highcharts);
    return (
        <div className={`${st.container} pool-item-event`}>
            {volumeData.length === 1 && volumeData[0][0] === 0 && volumeData[0][1] === 0 ? (
                <div>
                    {' '}
                    <Spinner />
                </div>
            ) : (
                <>
                    <HighchartsReact
                        highcharts={Highcharts}
                        options={options}
                        containerProps={{
                            style: { height: '100%', width: '100%', display: 'block', overflow: 'hidden' },
                        }}
                    />
                    {children}
                </>
            )}
        </div>
    );
};

export default Chart;
