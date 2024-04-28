/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo } from 'react';
import * as Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';

import { ascend } from '$/utils/functional';

interface ISparkLineProps {
    data: any;
}

const defaultOptions: Highcharts.Options = {
    chart: {
        type: 'area',
        height: '120px',
        backgroundColor: 'transparent',
    },
    title: {
        text: '',
    },
    credits: {
        enabled: false,
    },
    xAxis: {
        // visible: false,
        type: 'datetime',
        labels: {
            enabled: false,
        },
        title: {
            text: '',
        },
        startOnTick: false,
        endOnTick: false,
    },
    yAxis: {
        labels: {
            enabled: false,
        },
        title: {
            text: '',
        },
        gridLineColor: 'transparent',
        startOnTick: false,
        endOnTick: false,
    },
    legend: {
        enabled: false,
    },
    tooltip: {
        // backgroundColor: 'white',
        // borderWidth: 1,
        hideDelay: 0,
        shared: true,
        // padding: 8,
        // borderColor: 'silver',
        // borderRadius: 3,
        // positioner: function (w, h, point) {
        //     return {x: point.plotX - w / 2, y: point.plotY - h};
        // }
    },
    plotOptions: {
        series: {
            animation: true,
            lineWidth: 1,
            shadow: false,
            states: {
                hover: {
                    lineWidth: 4,
                },
            },
            marker: {
                radius: 1,
                states: {
                    hover: {
                        radius: 2,
                    },
                },
            },
        },
        area: {
            fillColor: {
                linearGradient: {
                    x1: 0,
                    y1: 0,
                    x2: 0,
                    y2: 1,
                },
                stops: [
                    [0, '#9ebde2'],
                    [1, '#2f7ed8'],
                ],
            },
            marker: {
                radius: 2,
            },
            lineWidth: 1,
            states: {
                hover: {
                    lineWidth: 1,
                },
            },
            threshold: null,
        },
    },

    series: [
        {
            name: 'Accumulated reward',
            type: 'area',
            data: [],
        },
    ],
};

const RewardsSparkLine = ({ data }: ISparkLineProps): JSX.Element => {
    const options = useMemo(
        () => ({
            ...defaultOptions,
            series: [
                {
                    name: 'Accumulated reward',
                    lineWidth: 3,
                    type: 'area',
                    data: data
                        .sort(
                            ascend(({ timestamp }) => new Date(timestamp).getTime()),
                            data,
                        )
                        .map((item: any, currentIndex) => {
                            let accumulated = 0;
                            for (let k = 0; k < currentIndex; k++) {
                                accumulated += data[k].amount;
                            }
                            return [item.timestamp, (accumulated + item.amount) / 1e8];
                        }),
                },
            ],
        }),
        [data],
    );

    return <HighchartsReact oneToOne immutable highcharts={Highcharts} options={options} />;
};

export default RewardsSparkLine;
