import React from 'react';

import { IFarmPowerTableProps } from './interface';

import './FarmPowerProbabilityTable.scss';

const FarmPowerProbabilityTable = ({ data }: IFarmPowerTableProps): JSX.Element => (
    <table className="table farm-power-probability-table">
        <thead>
            <tr>
                <th scope="col" />
                <th scope="col">Farm Power</th>
                <th scope="col">Probability</th>
            </tr>
        </thead>
        <tbody>
            {data.map((tr) => (
                <tr key={tr.genotype}>
                    <th scope="row">
                        <div className="farm-power-probability-table__color-square" style={{ background: tr.color }} />
                    </th>
                    <td>{tr.farmPower}</td>
                    <td>{tr.probability.toFixed(2)}%</td>
                </tr>
            ))}
        </tbody>
    </table>
);

export default FarmPowerProbabilityTable;
