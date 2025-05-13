import dayjs from 'dayjs';
import Highcharts from 'highcharts';
import HighchartsReact from 'highcharts-react-official';
import React from 'react';

import gray from 'highcharts/themes/gray';

import st from './Chart.module.scss';

export interface IVolumeChartMarketplace {
    items: Array<[number, number]>;
    petes: Array<[number, number]>;
    ducks: Array<[number, number]>;
    turtles: Array<[number, number]>;
    canines: Array<[number, number]>;
}
const YEAR_DAYS = 366;

const Chart: React.FC<IVolumeChartMarketplace> = ({ items, petes, ducks, turtles, canines }) => {
    function getYearlyDates() {
        const dates: string[] = [new Date(Date.now()).toISOString().split('T')[0]];
        for (let i = 0; i <= YEAR_DAYS; i++) {
            dates.push(new Date(Date.now() - 1000 * 3600 * (i * 24)).toISOString().split('T')[0]);
        }
        return dates;
    }

    const invertDaysPassed = (arr) =>
        arr.map((obj) => {
            const daysPassedInverted = YEAR_DAYS - obj[0];
            return [daysPassedInverted + 1, obj[1]];
        });

    const itemsInv = invertDaysPassed(items);
    const petesInv = invertDaysPassed(petes);
    const ducksInv = invertDaysPassed(ducks);
    const turtlesInv = invertDaysPassed(turtles);
    const caninesInv = invertDaysPassed(canines);

    const yearDates = getYearlyDates();
    const sorted = yearDates
        .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
        .map((date) => dayjs(date).format('DD/MM/YYYY'))
        .filter((date) => {
            const currentYear = new Date().getFullYear();
            const dateYear = date.split('/')[2];
            return parseInt(dateYear, 10) >= currentYear - 1;
        });

    const options = {
        title: {
            text: 'Created auctions (Items - Petes - Ducks - Turtles)',
        },
        xAxis: {
            type: 'datetime',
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
            backgroundColor: '#1e2637',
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
                name: 'Items',
                data: itemsInv,
                color: 'var(--color-yellow)',
            },
            {
                name: 'Petes',
                data: petesInv,
                color: 'var(--color-light-blue)',
            },
            {
                name: 'Ducks',
                data: ducksInv,
                color: 'var(--color-pink)',
            },
            {
                name: 'Turtles',
                data: turtlesInv,
                color: 'var(--color-green)',
            },
            {
                name: 'Canines',
                data: caninesInv,
                color: 'var(--color-green)',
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
