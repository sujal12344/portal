import React from 'react';
import HighchartsReact from 'highcharts-react-official';

import Highcharts from 'highcharts/highstock';
import variablePie from 'highcharts/modules/variable-pie';

import './FarmPowerProbabilityDiagram.scss';

variablePie(Highcharts);

const FarmPowerProbabilityDiagram = ({ data }: { data: unknown }): JSX.Element => (
    <div className="farm-power-probability-diagram ">
        <HighchartsReact highcharts={Highcharts} options={data} />
    </div>
);

export default FarmPowerProbabilityDiagram;
