import { useTranslation } from 'react-i18next';
import type { RarityProbabilityTablePropsInterface } from './interface';

import './RarityProbabilityTable.scss';

const RarityProbabilityTable = ({ data }: RarityProbabilityTablePropsInterface): JSX.Element => {
    const { t } = useTranslation();

    return (
        <table className="table rarity-probability-table">
            <thead>
                <tr>
                    <th scope="col" />
                    <th scope="col">{t('genotype_probabilty_table.rarity')}</th>
                    <th scope="col">{t('genotype_probabilty_table.probability')}</th>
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
};

export default RarityProbabilityTable;
