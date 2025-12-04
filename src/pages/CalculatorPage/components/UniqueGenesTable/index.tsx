import { useTranslation } from 'react-i18next';

import useGetUniqueGenes from '$/hooks/useGetUniqueGenes';

import styles from './styles.module.scss';

const UniqueGenesTable = ({ genotypes: [firstGenotype, secondGenotype] }: { genotypes: string[] }) => {
    const uniqueGenes = useGetUniqueGenes(firstGenotype, secondGenotype);
    const { t } = useTranslation();

    return (
        <div className={`${styles.table} xmas-bg-dark`}>
            <h5>{t('unique_genes_table.title')}</h5>
            <div>
                {Object.entries(uniqueGenes).map((item, index) => (
                    <div
                        className={`${styles.tableRow} ${index % 2 === 0 ? 'xmas-bg-light' : 'extreame-light-bg-xmas'}`}
                        key={item[0]}
                    >
                        <span>{item[0]}</span>
                        <span>{t('unique_genes_table.unique_genes')}:</span>
                        <span>{item[1]}%</span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default UniqueGenesTable;
