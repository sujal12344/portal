import { useState } from 'react';
import { Trans, useTranslation, withTranslation } from 'react-i18next';

import type { WithRarityParams } from '$shared/types';
import { PossibleMutant } from '$shared/types/mutants';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import ButtonGroup from '$/components/common/ButtonGroup';
import { FarmPowerProbabilityDiagramData } from '$/types/browser/farmPowerProbabilityDiagramData';
import breedingService from '$/services/api/breeding';

import GenotypeRarityProbabilityTable from './GenotypeRarityProbabilityTable';
import RarityProbabilityTable from './RarityProbabilityTable';
import RarityProbabilityDiagram from './RarityProbabilityDiagram';

import './ChanceGetMutant.scss';

interface Props {
    data: Array<PossibleMutant & WithRarityParams>;
}

const ChanceGetMutant = ({ data }: Props): JSX.Element => {
    const { t } = useTranslation();
    const [buttonGroupData, setButtonGroupData] = useState([
        {
            id: 1,
            text: t('marketplace.order_by.rarity'),
            checked: true,
        },
        {
            id: 3,
            text: t('duck.genotype'),
            checked: false,
        },
    ]);

    const selectBtn = useEffectiveCallback((id: string | number) => {
        setButtonGroupData(
            buttonGroupData.map((btn) => {
                const newVal = btn;
                newVal.checked = btn.id === id;
                return newVal;
            }),
        );
    });

    // no data
    if (data.length === 0) {
        return (
            <div className="text-center">
                <img src="/ducks/hatched.svg" alt="hatched" />
                <div>
                    <Trans i18nKey="incubator.hatching.loading" />
                </div>
            </div>
        );
    }

    const rarityProbabilityDiagramData: FarmPowerProbabilityDiagramData = {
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
            enabled: true,
            formatter() {
                // @ts-expect-error auto-switched from ts-ignore
                // eslint-disable-next-line react/no-this-in-sfc
                const { y, rarity } = this.series.data[this.point.index].options;
                return `Probability to get ${rarity}%: <b>${y}%</b>`;
            },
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
    const dataGroupedByRarity = breedingService.groupByRarity(data);
    dataGroupedByRarity.forEach((element) => {
        rarityProbabilityDiagramData.series[0].data.push({
            y: parseFloat(element.probability.toFixed(2)),
            rarity: Math.round(element.rarity),
            color: element.color,
            enabled: false,
        });
    });

    return (
        <div className="chance-get-duck">
            <div className="text-center mb-3">
                <ButtonGroup buttons={buttonGroupData} selectBtn={selectBtn} />
            </div>

            {buttonGroupData[0].checked && (
                <div className="chance-get-duck__rarity-probability-table">
                    <div className="chance-get-duck__rarity_probability_diagram">
                        <RarityProbabilityDiagram data={rarityProbabilityDiagramData} />
                    </div>
                    <div className="chance-get-duck__rarity_probability_table">
                        <RarityProbabilityTable data={dataGroupedByRarity} t={t} />
                    </div>
                </div>
            )}

            {buttonGroupData[1].checked && (
                <div className="chance-get-duck__genotype-rarity_probability_table">
                    <GenotypeRarityProbabilityTable data={data} t={t} />
                </div>
            )}
        </div>
    );
};

export default withTranslation('translations')(ChanceGetMutant);
