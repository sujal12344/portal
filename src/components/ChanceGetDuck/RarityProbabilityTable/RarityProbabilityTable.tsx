import React from 'react';

import type { RarityProbabilityTablePropsInterface } from './interface';

import './RarityProbabilityTable.scss';

const RarityProbabilityTable = ({ data }: RarityProbabilityTablePropsInterface): JSX.Element => (
    <table className="table rarity-probability-table">
        <thead>
            <tr>
                <th scope="col" />
                <th scope="col">Rarity</th>
                <th scope="col">Probability</th>
            </tr>
        </thead>
        <tbody>
            {data.map((tr) => (
                <tr key={tr.genotype}>
                    <th scope="row">
                        <div className="rarity-probability-table__color-square" style={{ background: tr.color }} />
                    </th>
                    <td>{tr.rarity}%</td>
                    <td>{tr.probability.toFixed(2)}%</td>
                </tr>
            ))}
        </tbody>
    </table>
);

export default RarityProbabilityTable;
