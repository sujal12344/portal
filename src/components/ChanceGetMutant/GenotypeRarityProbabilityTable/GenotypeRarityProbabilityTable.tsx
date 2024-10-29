import { useState } from 'react';
import { TFunction } from 'react-i18next';

import type { WithRarityParams } from '$shared/types';
import { PossibleMutant } from '$shared/types/mutants';

import Pagination from '$/components/ChanceGetDuck/GenotypeRarityProbabilityTable/Pagination';
import './GenotypeRarityProbabilityTable.scss';

interface Props {
    data: Array<PossibleMutant & WithRarityParams>;
    t: TFunction;
}

const GenotypeRarityProbabilityTable = ({ data, t }: Props): JSX.Element => {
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
                        <tr key={tr.genotype}>
                            {/* <th scope="row"><img src={getImageByGenotype(data[index].genotype)}/></th> */}
                            <td>{tr.genotype}</td>
                            <td>{Math.round(tr.rarity)}%</td>
                            <td>{tr.probability.toFixed(2)}%</td>
                        </tr>
                    );
                }
                return null;
            });

    return (
        <>
            <table className="table rarity-probability-table">
                <thead>
                    <tr>
                        {/* <th scope="col"></th> */}
                        <th scope="col">{t('genotype_probabilty_table.genotype')}</th>
                        <th scope="col">{t('genotype_probabilty_table.rarity')}</th>
                        <th scope="col">{t('genotype_probabilty_table.probability')}</th>
                    </tr>
                </thead>
                <tbody>{generateTr()}</tbody>
            </table>
            <ul className="rarity-probability-table__navigation mt-2">
                <Pagination totalPages={numberOfPages} currentPage={currentPage} setCurrentPage={setCurrentPage} />
            </ul>
        </>
    );
};

export default GenotypeRarityProbabilityTable;
