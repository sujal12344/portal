import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import farmingTurtlesService from '$/services/api/turtles-farming/instance';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import breedingService from '$/services/api/breeding';
import { FarmPowerProbabilityDiagramData } from '$/types/browser/farmPowerProbabilityDiagramData';

import ButtonGroup from '../common/ButtonGroup/ButtonGroup';
import GenotypeTable from './GenotypeTable/GenotypeTable';
import FarmPowerProbabilityTable from './FarmPowerProbabilityTable/FarmPowerProbabilityTable';
import FarmPowerProbabilityDiagram from './FarmPowerProbabilityDiagram/FarmPowerProbabilityDiagram';

import './ChanceGetTurtle.scss';

interface Props {
    data: Array<{
        name: string;
        genotype: string;
        probability: number;
        farmingPower: number;
    }>;
}

const ChanceGetTurtle = ({ data }: Props): JSX.Element => {
    const { t } = useTranslation();

    const [turtlesPower, setTurtlesPower] = useState<
        Array<{ name: string; genotype: string; farmPower: number; probability: number }>
    >([]);
    const [dataGroupedByFarmPower, setDataGroupedByFarmPower] = useState<
        Array<{ name: string; genotype: string; farmPower: number; probability: number }>
    >([]);
    const [farmPowerProbabilityDiagramData, setFarmPowerProbabilityDiagramData] = useState({});
    const [buttonGroupData, setButtonGroupData] = useState([
        {
            id: 1,
            text: t('turtle.farm_power'),
            checked: true,
        },
        {
            id: 2,
            text: t('turtle.genotype'),
            checked: false,
        },
    ]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const TurtlesWithFarmPower = await farmingTurtlesService.getTurtlesFarmPower(data);
                setTurtlesPower(TurtlesWithFarmPower);
            } catch (error) {
                console.error('Error fetching turtle power:', error);
            }
        };

        fetchData();
    }, [data]);
    const selectBtn = useEffectiveCallback((id: string | number) => {
        setButtonGroupData(
            buttonGroupData.map((btn) => {
                const newVal = btn;
                newVal.checked = btn.id === id;
                return newVal;
            }),
        );
    });
    useEffect(() => {
        if (turtlesPower.length !== 0) {
            const farmPowerProbabilityDiagramData: FarmPowerProbabilityDiagramData = {
                chart: {
                    type: 'pie',
                    backgroundColor: 'transparent',
                    enabled: false,
                    animation: false,
                    spacingTop: 0,
                    spacingRight: 0,
                    spacingBottom: 0,
                    spacingLeft: 0,
                    plotBorderWidth: 0,
                    marginRight: 0,
                    marginLeft: 0,
                    marginTop: 0,
                    marginBottom: 0,
                    height: 200,
                    legend: false,
                },
                title: {
                    text: null,
                },
                credits: {
                    enabled: false,
                },
                plotOptions: {
                    series: {
                        animation: true,
                        dataLabels: {
                            enabled: false,
                        },
                    },
                    pie: {
                        allowPointSelect: false,
                        cursor: 'pointer',
                        dataLabels: {
                            enabled: false,
                        },
                        showInLegend: false,
                        shadow: false,
                        borderWidth: 0, // < set this option
                    },
                },
                tooltip: {
                    enabled: false,
                    formatter() {},
                },
                series: [
                    {
                        name: 'Probability',
                        enabled: false,
                        minPointSize: 20,
                        innerSize: '80%',
                        zMin: 0,
                        data: [],
                    },
                ],
            };
            const dataGroupedByFarmPower = breedingService.groupByFarmPower(turtlesPower);
            setDataGroupedByFarmPower(dataGroupedByFarmPower);
            farmPowerProbabilityDiagramData.series[0].data = dataGroupedByFarmPower.map((element) => ({
                y: parseFloat(element.probability.toFixed(2)),
                farmPower: element.farmPower,
                color: element.color,
                enabled: false,
            }));
            setFarmPowerProbabilityDiagramData(farmPowerProbabilityDiagramData);
        }
    }, [turtlesPower]);

    if (turtlesPower.length === 0 || dataGroupedByFarmPower.length === 0) {
        return <p>{t('turtle.loading_information')}</p>;
    }
    return (
        <div className="chance-get-turtle">
            <div className="text-center mb-3">
                <ButtonGroup buttons={buttonGroupData} selectBtn={selectBtn} />
            </div>
            {buttonGroupData[0].checked && (
                <div className="chance-get-turtle__farm_power-probability-table">
                    <div className="chance-get-turtle__farm_power_probability_diagram">
                        <FarmPowerProbabilityDiagram data={farmPowerProbabilityDiagramData} />
                    </div>
                    <div className="chance-get-turtle__farm_power_probability_table">
                        <FarmPowerProbabilityTable data={dataGroupedByFarmPower} />
                    </div>
                </div>
            )}
            {buttonGroupData[1].checked && (
                <div className="chance-get-turtle__genotype-farm_probability_table">
                    <GenotypeTable data={turtlesPower} />
                </div>
            )}
        </div>
    );
};

export default ChanceGetTurtle;
