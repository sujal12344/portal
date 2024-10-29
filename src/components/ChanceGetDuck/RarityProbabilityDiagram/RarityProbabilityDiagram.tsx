import HighchartsReact from 'highcharts-react-official';

import Highcharts from 'highcharts/highstock';
import variablePie from 'highcharts/modules/variable-pie';

import { FarmPowerProbabilityDiagramData } from '$/types/browser/farmPowerProbabilityDiagramData';
import './RarityProbabilityDiagram.scss';

variablePie(Highcharts);

interface IProps {
    data: FarmPowerProbabilityDiagramData;
}

const RarityProbabilityDiagram = ({ data }: IProps): JSX.Element => (
    <div className="rarity-probability-diagram ">
        <HighchartsReact highcharts={Highcharts} options={data} />
    </div>
);

export default RarityProbabilityDiagram;
