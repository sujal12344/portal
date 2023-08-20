import React, { useState } from 'react';

import { IGenotypeTableProps } from './interface';
import './GenotypeTable.scss';

const GenotypeTable = ({ data }: IGenotypeTableProps): JSX.Element => {
    const [currentPage, setCurrentPage] = useState(0);

    const trOnPage = 7;
    const numberOfPages: number = Math.ceil(data.length / trOnPage);

    const generateTr = () =>
        data
            .sort((a, b) => {
                const keyA = a.probability;
                const keyB = b.probability;
                if (keyA < keyB) return 1;
                if (keyA > keyB) return -1;
                return 0;
            })
            .map((tr, index) => {
                const startDiapazon = currentPage * trOnPage;
                const endDiapazon = currentPage * trOnPage + trOnPage;
                if (startDiapazon <= index && index < endDiapazon) {
                    return (
                        <tr key={tr.name}>
                            <td>{tr.genotype}</td>
                            <td>{tr.probability.toFixed(2)}%</td>
                        </tr>
                    );
                }
                return null;
            });
    const navigationLiList = () => {
        const result: number[] = [];
        for (let i = 0; i < numberOfPages; i++) {
            result.push(i + 1);
        }
        return result;
    };
    return (
        <>
            <table className="table geno-probability-table">
                <thead>
                    <tr>
                        {/* <th scope="col"></th> */}
                        <th scope="col">Genotype</th>
                        <th scope="col">Probability</th>
                    </tr>
                </thead>
                <tbody>{generateTr()}</tbody>
            </table>
            <ul className="geno-probability-table__navigation mt-2">
                {navigationLiList().map((num) => (
                    <li
                        key={num}
                        onClick={() => setCurrentPage(num - 1)}
                        onKeyPress={() => setCurrentPage(num - 1)}
                        className={currentPage + 1 === num ? 'current' : ''}
                    >
                        {num}
                    </li>
                ))}
            </ul>
        </>
    );
};

export default GenotypeTable;
