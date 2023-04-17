import React from 'react';
import HighchartsReact from 'highcharts-react-official';

import Highcharts from 'highcharts/highstock';
import variablePie from 'highcharts/modules/variable-pie';

import './RarityProbabilityDiagram.scss';

variablePie(Highcharts);

const RarityProbabilityDiagram = ({ data }: any): JSX.Element => (
    <div className="rarity-probability-diagram ">
        <HighchartsReact highcharts={Highcharts} options={data} />
    </div>
);

export default RarityProbabilityDiagram;
