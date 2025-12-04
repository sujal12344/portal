import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PossibleAnimal } from '$shared/types/animals';
import './GenotypeRarityProbabilityTable.scss';

import Pagination from './Pagination';

interface Props {
    data: Array<PossibleAnimal & { rarity: number }>;
}

const GenotypeRarityProbabilityTable = ({ data }: Props): JSX.Element => {
    const { t } = useTranslation();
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
                        <tr
                            key={tr.genotype}
                            className={`${index % 2 === 0 ? 'xmas-bg-light' : 'extreame-light-bg-xmas'}`}
                        >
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
